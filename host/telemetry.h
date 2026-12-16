#pragma once

// ============================================================================
// host/telemetry.h — Opt-In Read-Only Hardware Telemetry & Two-Way Clipboard
//                    (namespace telemetry)
//
// IMPORTANT: host/main.cpp includes this header INSIDE `namespace { ... }`.
// NEVER add `#include <...>` directives to this file!
//
// Required `#include` directives in host/main.cpp BEFORE `namespace {`:
//   #define WIN32_LEAN_AND_MEAN
//   #define NOMINMAX
//   #include <winsock2.h>   // MUST precede <windows.h>
//   #include <ws2tcpip.h>
//   #include <windows.h>
//   #include <iphlpapi.h>
//   // Plus standard headers already included by host/main.cpp:
//   // <string>, <algorithm>, <atomic>, <cstdint>, <deque>, <mutex>, <thread>
//
// Required linker libraries in host/build.py:
//   iphlpapi.lib (plus already-present user32.lib, kernel32.lib)
//
// Protocol (WebView2 postMessage):
//   Incoming:
//     telemetry|start       -> start 2000ms hardware telemetry polling (paused while minimized)
//     telemetry|stop        -> stop hardware telemetry polling immediately
//     telemetry|poll        -> capture & send one telemetry sample immediately
//     telemetry|clipOn      -> enable native Windows clipboard listener (WM_CLIPBOARDUPDATE)
//     telemetry|clipOff     -> disable native Windows clipboard listener
//     clip|read             -> read CF_UNICODETEXT -> clip|value|<text> or clip|empty|
//     clip|write|<text>     -> write CF_UNICODETEXT (records seq to prevent echo)
//   Outgoing:
//     telemetry|<json>      -> {"battery":{...},"cpu":{...},"memory":{...},"network":{...},"disk":{...}}
//     clip|value|<text>     -> clipboard text change or clip|read result
//     clip|empty|           -> clipboard has no text on clip|read
//
// ZERO background threads or polling run by default until JS opts in.
// ============================================================================

namespace telemetry {
using std::wstring;

constexpr UINT dispatchMsg = WM_APP + 22;
constexpr size_t maxClipboardChars = 65536;
constexpr ULONGLONG pollIntervalMs = 2000ULL;
constexpr ULONGLONG diskRefreshIntervalMs = 15000ULL;

std::mutex queueMutex;
std::deque<wstring> outbound;

std::mutex sampleMutex;
bool hasPrevCpu = false;
uint64_t prevIdle = 0;
uint64_t prevKernel = 0;
uint64_t prevUser = 0;

bool hasPrevNet = false;
ULONGLONG prevNetTick = 0;
uint64_t prevRxTotal = 0;
uint64_t prevTxTotal = 0;

bool hasCachedDisk = false;
ULONGLONG lastDiskTick = 0;
uint64_t cachedDiskTotal = 0;
uint64_t cachedDiskFree = 0;
uint64_t cachedDiskUsed = 0;

std::mutex clipMutex;
std::atomic<DWORD> lastClipSeq{0};
wstring lastSentClip;
bool clipListenerRegistered = false;

std::mutex lifecycleMutex;
HANDLE wakeEvent = nullptr;
std::thread worker;
bool workerRunning = false;

std::atomic<bool> pollingActive{false};
std::atomic<bool> clipWatchActive{false};
std::atomic<bool> windowMinimized{false};
std::atomic<bool> shuttingDown{false};

// ---- Helpers ----

uint64_t fileTimeToU64(const FILETIME& ft) {
    return (static_cast<uint64_t>(ft.dwHighDateTime) << 32) | static_cast<uint64_t>(ft.dwLowDateTime);
}

wstring formatFixed1(double val) {
    if (!(val >= 0.0)) val = 0.0;
    if (val > 100.0) val = 100.0;
    const uint64_t scaled = static_cast<uint64_t>(val * 10.0 + 0.5);
    return std::to_wstring(scaled / 10) + L"." + std::to_wstring(scaled % 10);
}

void enqueueRaw(const wstring& msg) {
    if (shuttingDown.load()) return;
    {
        std::lock_guard<std::mutex> lock(queueMutex);
        outbound.push_back(msg);
    }
    if (window) PostMessageW(window, dispatchMsg, 0, 0);
}

void flushMessages() {
    std::deque<wstring> batch;
    {
        std::lock_guard<std::mutex> lock(queueMutex);
        batch.swap(outbound);
    }
    if (!view || closing) return;
    for (const auto& msg : batch) {
        view->PostWebMessageAsString(msg.c_str());
    }
}

// ---- Hardware Telemetry Sampling (read-only) ----

DWORD getLogicalCoreCount() {
    static const DWORD cachedCores = []() -> DWORD {
        DWORD count = GetActiveProcessorCount(ALL_PROCESSOR_GROUPS);
        if (count == 0) {
            SYSTEM_INFO si{};
            GetNativeSystemInfo(&si);
            count = si.dwNumberOfProcessors;
        }
        return count;
    }();
    return cachedCores;
}

void readRawNetTotals(uint64_t& rxOut, uint64_t& txOut) {
    rxOut = 0;
    txOut = 0;
    PMIB_IF_TABLE2 table = nullptr;
    if (GetIfTable2(&table) != NO_ERROR || !table) return;
    for (ULONG i = 0; i < table->NumEntries; ++i) {
        const MIB_IF_ROW2& row = table->Table[i];
        if (row.OperStatus != IfOperStatusUp) continue;
        if (row.Type == IF_TYPE_SOFTWARE_LOOPBACK) continue;
        if (row.InterfaceAndOperStatusFlags.FilterInterface) continue;
        rxOut += row.InOctets;
        txOut += row.OutOctets;
    }
    FreeMibTable(table);
}

void seedBaselines() {
    std::lock_guard<std::mutex> lock(sampleMutex);
    FILETIME idleFt{}, kernelFt{}, userFt{};
    if (GetSystemTimes(&idleFt, &kernelFt, &userFt)) {
        prevIdle = fileTimeToU64(idleFt);
        prevKernel = fileTimeToU64(kernelFt);
        prevUser = fileTimeToU64(userFt);
        hasPrevCpu = true;
    }
    uint64_t rx = 0, tx = 0;
    readRawNetTotals(rx, tx);
    prevRxTotal = rx;
    prevTxTotal = tx;
    prevNetTick = GetTickCount64();
    hasPrevNet = true;
}

wstring collectTelemetryJson() {
    // 1. Battery
    SYSTEM_POWER_STATUS sps{};
    bool hasBattery = false;
    int batPercent = 100;
    bool acOnline = true;
    bool charging = false;
    int lifeSeconds = -1;
    if (GetSystemPowerStatus(&sps)) {
        hasBattery = (sps.BatteryFlag != 128 && sps.BatteryFlag != 255 && sps.BatteryLifePercent <= 100);
        batPercent = hasBattery ? static_cast<int>(sps.BatteryLifePercent) : 100;
        acOnline = (sps.ACLineStatus == 1);
        charging = hasBattery && (((sps.BatteryFlag & 8) != 0) || (acOnline && batPercent < 100));
        if (hasBattery && sps.BatteryLifeTime != static_cast<DWORD>(-1)) {
            lifeSeconds = static_cast<int>(sps.BatteryLifeTime);
        }
    }

    // 2. CPU (delta of GetSystemTimes; Windows kernelTime includes idleTime)
    double cpuPercent = 0.0;
    double kernelPercent = 0.0;
    double userPercent = 0.0;
    const DWORD activeCores = getLogicalCoreCount();

    // 3. Memory
    MEMORYSTATUSEX mem{};
    mem.dwLength = sizeof(mem);
    uint64_t memTotal = 0;
    uint64_t memAvail = 0;
    uint64_t memUsed = 0;
    int memLoad = 0;
    if (GlobalMemoryStatusEx(&mem)) {
        memTotal = mem.ullTotalPhys;
        memAvail = mem.ullAvailPhys;
        memUsed = (memTotal >= memAvail) ? (memTotal - memAvail) : 0;
        memLoad = static_cast<int>(mem.dwMemoryLoad);
    }

    // 4. Network (delta of GetIfTable2)
    uint64_t rxTotal = 0;
    uint64_t txTotal = 0;
    uint64_t rxBps = 0;
    uint64_t txBps = 0;
    readRawNetTotals(rxTotal, txTotal);
    const ULONGLONG nowTick = GetTickCount64();

    {
        std::lock_guard<std::mutex> lock(sampleMutex);
        FILETIME idleFt{}, kernelFt{}, userFt{};
        if (GetSystemTimes(&idleFt, &kernelFt, &userFt)) {
            const uint64_t curIdle = fileTimeToU64(idleFt);
            const uint64_t curKernel = fileTimeToU64(kernelFt);
            const uint64_t curUser = fileTimeToU64(userFt);
            if (hasPrevCpu) {
                const uint64_t dIdle = (curIdle >= prevIdle) ? (curIdle - prevIdle) : 0;
                const uint64_t dKernelInclIdle = (curKernel >= prevKernel) ? (curKernel - prevKernel) : 0;
                const uint64_t dUser = (curUser >= prevUser) ? (curUser - prevUser) : 0;
                const uint64_t dTotal = dKernelInclIdle + dUser;
                const uint64_t dKernelActive = (dKernelInclIdle >= dIdle) ? (dKernelInclIdle - dIdle) : 0;
                if (dTotal > 0) {
                    kernelPercent = std::clamp(100.0 * static_cast<double>(dKernelActive) / static_cast<double>(dTotal), 0.0, 100.0);
                    userPercent = std::clamp(100.0 * static_cast<double>(dUser) / static_cast<double>(dTotal), 0.0, 100.0);
                    cpuPercent = std::clamp(kernelPercent + userPercent, 0.0, 100.0);
                }
            }
            prevIdle = curIdle;
            prevKernel = curKernel;
            prevUser = curUser;
            hasPrevCpu = true;
        }

        if (hasPrevNet && nowTick > prevNetTick) {
            const uint64_t dtMs = static_cast<uint64_t>(nowTick - prevNetTick);
            const uint64_t dRx = (rxTotal >= prevRxTotal) ? (rxTotal - prevRxTotal) : 0;
            const uint64_t dTx = (txTotal >= prevTxTotal) ? (txTotal - prevTxTotal) : 0;
            rxBps = static_cast<uint64_t>((static_cast<double>(dRx) * 1000.0) / static_cast<double>(dtMs) + 0.5);
            txBps = static_cast<uint64_t>((static_cast<double>(dTx) * 1000.0) / static_cast<double>(dtMs) + 0.5);
        }
        prevRxTotal = rxTotal;
        prevTxTotal = txTotal;
        prevNetTick = nowTick;
        hasPrevNet = true;
    }

    // 5. Disk (C:\ read-only free space, throttled to once per ~15s)
    bool needDiskRefresh = false;
    uint64_t diskTotal = 0;
    uint64_t diskFree = 0;
    uint64_t diskUsed = 0;
    {
        std::lock_guard<std::mutex> lock(sampleMutex);
        if (!hasCachedDisk || (nowTick - lastDiskTick) >= diskRefreshIntervalMs) {
            needDiskRefresh = true;
        } else {
            diskTotal = cachedDiskTotal;
            diskFree = cachedDiskFree;
            diskUsed = cachedDiskUsed;
        }
    }
    if (needDiskRefresh) {
        ULARGE_INTEGER freeAvail{};
        ULARGE_INTEGER totalBytes{};
        ULARGE_INTEGER totalFree{};
        if (GetDiskFreeSpaceExW(L"C:\\", &freeAvail, &totalBytes, &totalFree)) {
            diskTotal = totalBytes.QuadPart;
            diskFree = totalFree.QuadPart;
            diskUsed = (diskTotal >= diskFree) ? (diskTotal - diskFree) : 0;
            std::lock_guard<std::mutex> lock(sampleMutex);
            cachedDiskTotal = diskTotal;
            cachedDiskFree = diskFree;
            cachedDiskUsed = diskUsed;
            lastDiskTick = nowTick;
            hasCachedDisk = true;
        } else {
            std::lock_guard<std::mutex> lock(sampleMutex);
            diskTotal = cachedDiskTotal;
            diskFree = cachedDiskFree;
            diskUsed = cachedDiskUsed;
        }
    }

    wstring json = L"{";
    json += L"\"battery\":{";
    json += L"\"hasBattery\":" + wstring(hasBattery ? L"true" : L"false");
    json += L",\"percent\":" + std::to_wstring(batPercent);
    json += L",\"charging\":" + wstring(charging ? L"true" : L"false");
    json += L",\"acOnline\":" + wstring(acOnline ? L"true" : L"false");
    json += L",\"lifeSeconds\":" + std::to_wstring(lifeSeconds);
    json += L"}";

    json += L",\"cpu\":{";
    json += L"\"percent\":" + formatFixed1(cpuPercent);
    json += L",\"kernelPercent\":" + formatFixed1(kernelPercent);
    json += L",\"userPercent\":" + formatFixed1(userPercent);
    json += L",\"cores\":" + std::to_wstring(activeCores);
    json += L"}";

    json += L",\"memory\":{";
    json += L"\"totalBytes\":" + std::to_wstring(memTotal);
    json += L",\"usedBytes\":" + std::to_wstring(memUsed);
    json += L",\"availBytes\":" + std::to_wstring(memAvail);
    json += L",\"loadPercent\":" + std::to_wstring(memLoad);
    json += L"}";

    json += L",\"network\":{";
    json += L"\"rxBps\":" + std::to_wstring(rxBps);
    json += L",\"txBps\":" + std::to_wstring(txBps);
    json += L",\"rxTotal\":" + std::to_wstring(rxTotal);
    json += L",\"txTotal\":" + std::to_wstring(txTotal);
    json += L"}";

    json += L",\"disk\":{";
    json += L"\"drive\":\"C:\"";
    json += L",\"totalBytes\":" + std::to_wstring(diskTotal);
    json += L",\"usedBytes\":" + std::to_wstring(diskUsed);
    json += L",\"freeBytes\":" + std::to_wstring(diskFree);
    json += L"}";
    json += L"}";
    return json;
}

void emitTelemetrySample() {
    if (shuttingDown.load()) return;
    enqueueRaw(L"telemetry|" + collectTelemetryJson());
}

// ---- Windows Clipboard Sync ----

bool openClipboardRetry(HWND owner) {
    for (int attempt = 0; attempt < 3; ++attempt) {
        if (OpenClipboard(owner)) return true;
        Sleep(10);
    }
    return false;
}

bool readClipboardText(wstring& out) {
    out.clear();
    if (!IsClipboardFormatAvailable(CF_UNICODETEXT)) return false;
    if (!openClipboardRetry(window)) return false;
    bool ok = false;
    HANDLE hData = GetClipboardData(CF_UNICODETEXT);
    if (hData) {
        const auto* ptr = static_cast<const wchar_t*>(GlobalLock(hData));
        if (ptr) {
            const size_t maxBytes = GlobalSize(hData);
            const size_t maxWchars = std::min<size_t>(maxClipboardChars, maxBytes / sizeof(wchar_t));
            size_t len = 0;
            while (len < maxWchars && ptr[len] != L'\0') ++len;
            out.assign(ptr, len);
            GlobalUnlock(hData);
            ok = !out.empty();
        }
    }
    CloseClipboard();
    return ok;
}

void writeClipboardText(const wstring& rawText) {
    const wstring text = rawText.size() > maxClipboardChars ? rawText.substr(0, maxClipboardChars) : rawText;
    const size_t bytes = (text.size() + 1) * sizeof(wchar_t);
    HGLOBAL hMem = GlobalAlloc(GMEM_MOVEABLE, bytes);
    if (!hMem) return;
    auto* dst = static_cast<wchar_t*>(GlobalLock(hMem));
    if (!dst) {
        GlobalFree(hMem);
        return;
    }
    if (!text.empty()) {
        std::copy(text.begin(), text.end(), dst);
    }
    dst[text.size()] = L'\0';
    GlobalUnlock(hMem);

    if (!openClipboardRetry(window)) {
        GlobalFree(hMem);
        return;
    }
    EmptyClipboard();
    if (!SetClipboardData(CF_UNICODETEXT, hMem)) {
        GlobalFree(hMem);
        CloseClipboard();
        return;
    }
    // Record sequence number & value BEFORE releasing clipboard so watcher never echoes back
    {
        std::lock_guard<std::mutex> lock(clipMutex);
        lastSentClip = text;
        lastClipSeq.store(GetClipboardSequenceNumber());
    }
    CloseClipboard();
}

void checkClipboardChange() {
    const DWORD seq = GetClipboardSequenceNumber();
    if (seq == lastClipSeq.load()) return;

    wstring text;
    const bool hasText = readClipboardText(text);
    bool shouldEmit = false;
    {
        std::lock_guard<std::mutex> lock(clipMutex);
        if (seq == lastClipSeq.load()) return;
        lastClipSeq.store(seq);
        if (hasText && text != lastSentClip) {
            lastSentClip = text;
            shouldEmit = true;
        }
    }
    if (shouldEmit) {
        enqueueRaw(L"clip|value|" + text);
    }
}

void updateClipboardListener(bool enable) {
    if (!window) return;
    if (enable && !clipListenerRegistered) {
        if (AddClipboardFormatListener(window)) {
            clipListenerRegistered = true;
        }
    } else if (!enable && clipListenerRegistered) {
        RemoveClipboardFormatListener(window);
        clipListenerRegistered = false;
    }
}

void onClipboardUpdate() {
    if (shuttingDown.load() || !clipWatchActive.load() || windowMinimized.load()) return;
    checkClipboardChange();
}

void setWindowMinimized(bool minimized) {
    const bool prev = windowMinimized.exchange(minimized);
    if (prev == minimized) return;
    {
        std::lock_guard<std::mutex> lock(lifecycleMutex);
        if (wakeEvent) SetEvent(wakeEvent);
    }
    if (!minimized && !shuttingDown.load() && clipWatchActive.load()) {
        checkClipboardChange();
    }
}

// ---- Background Worker (strictly opt-in, hardware telemetry only) ----

void workerLoop() {
    bool seededTelemetry = false;
    ULONGLONG lastSampleTick = 0;

    for (;;) {
        if (shuttingDown.load() || !pollingActive.load()) {
            std::lock_guard<std::mutex> lock(lifecycleMutex);
            if (shuttingDown.load() || !pollingActive.load()) {
                workerRunning = false;
                return;
            }
        }

        if (windowMinimized.load()) {
            if (wakeEvent) {
                WaitForSingleObject(wakeEvent, INFINITE);
            } else {
                Sleep(250);
            }
            continue;
        }

        const ULONGLONG now = GetTickCount64();
        if (!seededTelemetry) {
            seedBaselines();
            seededTelemetry = true;
            lastSampleTick = now;
            if (wakeEvent) WaitForSingleObject(wakeEvent, 150);
            if (shuttingDown.load() || !pollingActive.load() || windowMinimized.load()) continue;
            emitTelemetrySample();
            lastSampleTick = GetTickCount64();
        } else if (now - lastSampleTick >= pollIntervalMs) {
            emitTelemetrySample();
            lastSampleTick = GetTickCount64();
        }

        const ULONGLONG elapsed = GetTickCount64() - lastSampleTick;
        const DWORD waitMs = (elapsed >= pollIntervalMs) ? 10U : static_cast<DWORD>(pollIntervalMs - elapsed);
        if (wakeEvent) {
            WaitForSingleObject(wakeEvent, waitMs);
        } else {
            Sleep(waitMs);
        }
    }
}

void syncWorker() {
    std::thread toJoin;
    {
        std::lock_guard<std::mutex> lock(lifecycleMutex);
        const bool wantAny = !shuttingDown.load() && pollingActive.load();
        if (!wantAny) {
            if (wakeEvent) SetEvent(wakeEvent);
            if (worker.joinable()) toJoin = std::move(worker);
        } else if (workerRunning) {
            if (wakeEvent) SetEvent(wakeEvent);
            return;
        } else {
            if (worker.joinable()) toJoin = std::move(worker);
        }
    }
    if (toJoin.joinable()) toJoin.join();

    std::lock_guard<std::mutex> lock(lifecycleMutex);
    const bool wantAny = !shuttingDown.load() && pollingActive.load();
    if (wantAny && !workerRunning && !worker.joinable()) {
        if (!wakeEvent) {
            wakeEvent = CreateEventW(nullptr, FALSE, FALSE, nullptr);
        }
        workerRunning = true;
        worker = std::thread(workerLoop);
    }
}

// ---- Message Entry Point & Shutdown ----

void receive(const wstring& msg) {
    if (shuttingDown.load()) return;

    if (msg == L"telemetry|start") {
        pollingActive.store(true);
        syncWorker();
    } else if (msg == L"telemetry|stop") {
        pollingActive.store(false);
        syncWorker();
    } else if (msg == L"telemetry|poll") {
        emitTelemetrySample();
    } else if (msg == L"telemetry|clipOn") {
        {
            std::lock_guard<std::mutex> lock(clipMutex);
            lastClipSeq.store(GetClipboardSequenceNumber());
        }
        clipWatchActive.store(true);
        updateClipboardListener(true);
    } else if (msg == L"telemetry|clipOff") {
        clipWatchActive.store(false);
        updateClipboardListener(false);
    } else if (msg == L"clip|read") {
        wstring text;
        if (readClipboardText(text)) {
            enqueueRaw(L"clip|value|" + text);
        } else {
            enqueueRaw(L"clip|empty|");
        }
    } else if (msg.rfind(L"clip|write|", 0) == 0) {
        writeClipboardText(msg.substr(11));
    }
}

void shutdown() {
    shuttingDown.store(true);
    pollingActive.store(false);
    clipWatchActive.store(false);
    updateClipboardListener(false);
    syncWorker();

    {
        std::lock_guard<std::mutex> lock(lifecycleMutex);
        if (wakeEvent) {
            CloseHandle(wakeEvent);
            wakeEvent = nullptr;
        }
    }
    {
        std::lock_guard<std::mutex> lock(queueMutex);
        outbound.clear();
    }
}
} // namespace telemetry
