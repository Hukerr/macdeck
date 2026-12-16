#pragma once

// ============================================================================
// host/live-bridge.h — Async C++17 Public-Internet Bridge (namespace livebridge)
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
//   #include <icmpapi.h>
//   #include <windns.h>
//   #include <winhttp.h>
//   // Plus standard headers already included by host/main.cpp:
//   // <string>, <vector>, <algorithm>, <array>, <atomic>, <cstdint>,
//   // <deque>, <map>, <memory>, <mutex>, <sstream>, <thread>
//
// Required linker libraries in host/build.py:
//   ws2_32.lib, iphlpapi.lib, dnsapi.lib, winhttp.lib
//
// Protocol (WebView2 postMessage):
//   Incoming: live|<reqId>|<op>|<payload>
//   Outgoing: live|<reqId>|ok|<json>
//             live|<reqId>|err|<error-message>
//
// Operations:
//   fetch     : <METHOD>|<URL>  (GET|HEAD, http|https, SSRF + manual redirects)
//   ping      : <host>|<count>  (1..4, ICMP echo, SSRF-protected)
//   dns       : <host>|<type>   (A|AAAA|CNAME|MX|TXT|NS)
//   whois     : <domain>        (TCP 43 whois.iana.org -> validated referral)
//   speedtest : (empty)         (Cloudflare 512KB fallback GitHub README)
//   ai        : JSON {"url","apiKey","body","allowLocalOllama"}
// ============================================================================

namespace livebridge {
using std::string;
using std::wstring;

constexpr UINT dispatchMsg = WM_APP + 21;
constexpr int maxConcurrent = 6;
constexpr size_t maxFetchBytes = 512ULL * 1024ULL;
constexpr size_t maxAiBytes = 256ULL * 1024ULL;
constexpr size_t maxWhoisBytes = 32ULL * 1024ULL;
constexpr size_t maxSpeedtestBytes = 1024ULL * 1024ULL;
constexpr int maxRedirectHops = 5;

struct TrackedHttp {
    HINTERNET handle = nullptr;
};

struct TrackedSocket {
    SOCKET sock = INVALID_SOCKET;
};

struct WorkerEntry {
    std::shared_ptr<std::atomic<bool>> done;
    std::thread thread;
};

std::mutex queueMutex;
std::deque<wstring> outbound;

std::mutex wsaMutex;
bool wsaStarted = false;

std::mutex sessionMutex;
HINTERNET sharedSession = nullptr;

std::mutex handleMutex;
std::vector<std::shared_ptr<TrackedHttp>> activeRequests;
std::vector<std::shared_ptr<TrackedSocket>> activeSockets;

std::mutex eventMutex;
HANDLE stopEvent = nullptr;

std::mutex workersMutex;
std::vector<WorkerEntry> workers;
std::atomic<int> activeWorkers{0};
std::atomic<bool> shuttingDown{false};

// ---- Encoding & formatting helpers ----

wstring utf8ToWide(const string& input) {
    if (input.empty()) return {};
    const int needed = MultiByteToWideChar(
        CP_UTF8, 0, input.data(), static_cast<int>(input.size()), nullptr, 0);
    if (needed <= 0) return {};
    wstring out(static_cast<size_t>(needed), L'\0');
    MultiByteToWideChar(
        CP_UTF8, 0, input.data(), static_cast<int>(input.size()), out.data(), needed);
    return out;
}

void trimIncompleteUtf8Tail(string& s) {
    if (s.empty()) return;
    size_t i = s.size();
    size_t cont = 0;
    while (i > 0 && cont < 3 && (static_cast<unsigned char>(s[i - 1]) & 0xC0U) == 0x80U) {
        --i;
        ++cont;
    }
    if (i == 0) {
        s.clear();
        return;
    }
    const unsigned char lead = static_cast<unsigned char>(s[i - 1]);
    size_t expected = 1;
    if ((lead & 0x80U) == 0x00U) expected = 1;
    else if ((lead & 0xE0U) == 0xC0U) expected = 2;
    else if ((lead & 0xF0U) == 0xE0U) expected = 3;
    else if ((lead & 0xF8U) == 0xF0U) expected = 4;
    else {
        s.resize(i - 1);
        return;
    }
    if (cont + 1 < expected) {
        s.resize(i - 1);
    }
}

string wideToUtf8(const wstring& input) {
    if (input.empty()) return {};
    const int needed = WideCharToMultiByte(
        CP_UTF8, 0, input.data(), static_cast<int>(input.size()),
        nullptr, 0, nullptr, nullptr);
    if (needed <= 0) return {};
    string out(static_cast<size_t>(needed), '\0');
    WideCharToMultiByte(
        CP_UTF8, 0, input.data(), static_cast<int>(input.size()),
        out.data(), needed, nullptr, nullptr);
    return out;
}

wstring toLowerAscii(const wstring& s) {
    wstring out = s;
    for (wchar_t& ch : out) {
        if (ch >= L'A' && ch <= L'Z') ch = static_cast<wchar_t>(ch - L'A' + L'a');
    }
    return out;
}

wstring toUpperAscii(const wstring& s) {
    wstring out = s;
    for (wchar_t& ch : out) {
        if (ch >= L'a' && ch <= L'z') ch = static_cast<wchar_t>(ch - L'a' + L'A');
    }
    return out;
}

string toLowerAsciiNarrow(const string& s) {
    string out = s;
    for (char& ch : out) {
        if (ch >= 'A' && ch <= 'Z') ch = static_cast<char>(ch - 'A' + 'a');
    }
    return out;
}

wstring trimWide(const wstring& s) {
    size_t start = 0;
    while (start < s.size() && (s[start] == L' ' || s[start] == L'\t' || s[start] == L'\r' || s[start] == L'\n')) {
        ++start;
    }
    size_t end = s.size();
    while (end > start && (s[end - 1] == L' ' || s[end - 1] == L'\t' || s[end - 1] == L'\r' || s[end - 1] == L'\n')) {
        --end;
    }
    return s.substr(start, end - start);
}

string trimNarrow(const string& s) {
    size_t start = 0;
    while (start < s.size() && (s[start] == ' ' || s[start] == '\t' || s[start] == '\r' || s[start] == '\n')) {
        ++start;
    }
    size_t end = s.size();
    while (end > start && (s[end - 1] == ' ' || s[end - 1] == '\t' || s[end - 1] == '\r' || s[end - 1] == '\n')) {
        --end;
    }
    return s.substr(start, end - start);
}

bool endsWithWide(const wstring& str, const wstring& suffix) {
    return str.size() >= suffix.size() &&
           str.compare(str.size() - suffix.size(), suffix.size(), suffix) == 0;
}

wstring jsonEscape(const wstring& text) {
    wstring out;
    out.reserve(text.size() + 16);
    for (wchar_t ch : text) {
        switch (ch) {
            case L'"': out += L"\\\""; break;
            case L'\\': out += L"\\\\"; break;
            case L'\b': out += L"\\b"; break;
            case L'\f': out += L"\\f"; break;
            case L'\n': out += L"\\n"; break;
            case L'\r': out += L"\\r"; break;
            case L'\t': out += L"\\t"; break;
            default:
                if (ch < 0x20) {
                    wchar_t buf[8]{};
                    swprintf_s(buf, L"\\u%04x", static_cast<unsigned>(ch));
                    out += buf;
                } else {
                    out.push_back(ch);
                }
        }
    }
    return out;
}

wstring formatFixed2(double val) {
    if (!(val >= 0.0) || val > 1e12) val = 0.0;
    const uint64_t scaled = static_cast<uint64_t>(val * 100.0 + 0.5);
    const uint64_t whole = scaled / 100;
    const uint64_t frac = scaled % 100;
    return std::to_wstring(whole) + L"." + (frac < 10 ? L"0" : L"") + std::to_wstring(frac);
}

wstring sanitizeError(const wstring& err) {
    wstring out;
    out.reserve(err.size());
    for (wchar_t ch : err) {
        if (ch == L'\r' || ch == L'\n' || ch == L'\t') out.push_back(L' ');
        else if (ch >= 0x20) out.push_back(ch);
    }
    return out.empty() ? L"网络请求失败。" : out;
}

// ---- Message queue ----

void enqueueOk(const wstring& reqId, const wstring& json) {
    if (shuttingDown.load()) return;
    {
        std::lock_guard<std::mutex> lock(queueMutex);
        outbound.push_back(L"live|" + reqId + L"|ok|" + json);
    }
    if (window) PostMessageW(window, dispatchMsg, 0, 0);
}

void enqueueError(const wstring& reqId, const wstring& error) {
    if (shuttingDown.load()) return;
    {
        std::lock_guard<std::mutex> lock(queueMutex);
        outbound.push_back(L"live|" + reqId + L"|err|" + sanitizeError(error));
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

// ---- Interruptible wait & active handle tracking ----

HANDLE getStopEvent() {
    std::lock_guard<std::mutex> lock(eventMutex);
    if (!stopEvent) {
        stopEvent = CreateEventW(nullptr, TRUE, shuttingDown.load() ? TRUE : FALSE, nullptr);
    }
    return stopEvent;
}

bool sleepInterruptible(DWORD ms) {
    if (shuttingDown.load()) return false;
    HANDLE ev = getStopEvent();
    if (!ev) {
        Sleep(ms);
        return !shuttingDown.load();
    }
    return WaitForSingleObject(ev, ms) == WAIT_TIMEOUT && !shuttingDown.load();
}

std::shared_ptr<TrackedHttp> registerHttpHandle(HINTERNET handle) {
    if (!handle) return nullptr;
    std::lock_guard<std::mutex> lock(handleMutex);
    if (shuttingDown.load()) {
        WinHttpCloseHandle(handle);
        return nullptr;
    }
    auto entry = std::make_shared<TrackedHttp>();
    entry->handle = handle;
    activeRequests.push_back(entry);
    return entry;
}

void closeHttpHandle(const std::shared_ptr<TrackedHttp>& entry) {
    if (!entry) return;
    HINTERNET h = nullptr;
    {
        std::lock_guard<std::mutex> lock(handleMutex);
        h = entry->handle;
        entry->handle = nullptr;
        activeRequests.erase(
            std::remove(activeRequests.begin(), activeRequests.end(), entry),
            activeRequests.end());
    }
    if (h) WinHttpCloseHandle(h);
}

std::shared_ptr<TrackedSocket> registerSocketHandle(SOCKET sock) {
    if (sock == INVALID_SOCKET) return nullptr;
    std::lock_guard<std::mutex> lock(handleMutex);
    if (shuttingDown.load()) {
        closesocket(sock);
        return nullptr;
    }
    auto entry = std::make_shared<TrackedSocket>();
    entry->sock = sock;
    activeSockets.push_back(entry);
    return entry;
}

void closeSocketHandle(const std::shared_ptr<TrackedSocket>& entry) {
    if (!entry) return;
    SOCKET s = INVALID_SOCKET;
    {
        std::lock_guard<std::mutex> lock(handleMutex);
        s = entry->sock;
        entry->sock = INVALID_SOCKET;
        activeSockets.erase(
            std::remove(activeSockets.begin(), activeSockets.end(), entry),
            activeSockets.end());
    }
    if (s != INVALID_SOCKET) closesocket(s);
}

void abortAllActiveHandles() {
    std::vector<HINTERNET> toCloseHttp;
    std::vector<SOCKET> toCloseSock;
    {
        std::lock_guard<std::mutex> lock(handleMutex);
        for (auto& entry : activeRequests) {
            if (entry && entry->handle) {
                toCloseHttp.push_back(entry->handle);
                entry->handle = nullptr;
            }
        }
        activeRequests.clear();
        for (auto& entry : activeSockets) {
            if (entry && entry->sock != INVALID_SOCKET) {
                toCloseSock.push_back(entry->sock);
                entry->sock = INVALID_SOCKET;
            }
        }
        activeSockets.clear();
    }
    for (HINTERNET h : toCloseHttp) WinHttpCloseHandle(h);
    for (SOCKET s : toCloseSock) closesocket(s);
}

// ---- Winsock & Strict SSRF Protection ----

bool ensureWinsock() {
    std::lock_guard<std::mutex> lock(wsaMutex);
    if (wsaStarted) return true;
    WSADATA wsa{};
    if (WSAStartup(MAKEWORD(2, 2), &wsa) == 0) {
        wsaStarted = true;
        return true;
    }
    return false;
}

bool isPublicIpv4(uint32_t ipHostOrder) {
    const uint32_t a = (ipHostOrder >> 24) & 0xFFU;
    const uint32_t b = (ipHostOrder >> 16) & 0xFFU;
    const uint32_t c = (ipHostOrder >> 8) & 0xFFU;
    if (a == 0) return false;                                 // 0.0.0.0/8
    if (a == 10) return false;                                // 10.0.0.0/8
    if (a == 100 && b >= 64 && b <= 127) return false;        // 100.64.0.0/10 (CGNAT)
    if (a == 127) return false;                               // 127.0.0.0/8 (loopback)
    if (a == 169 && b == 254) return false;                   // 169.254.0.0/16 (link-local / metadata)
    if (a == 172 && b >= 16 && b <= 31) return false;         // 172.16.0.0/12
    if (a == 192 && b == 0 && c == 0) return false;           // 192.0.0.0/24
    if (a == 192 && b == 168) return false;                   // 192.168.0.0/16
    if (a == 198 && (b == 18 || b == 19)) return false;       // 198.18.0.0/15
    if (a >= 224) return false;                               // 224.0.0.0/4 multicast + 240.0.0.0/4 reserved
    return true;
}

bool isPublicIpv6(const uint8_t b[16]) {
    bool allZero = true;
    for (int i = 0; i < 16; ++i) {
        if (b[i] != 0) { allZero = false; break; }
    }
    if (allZero) return false;                                // :: (unspecified)

    bool first15Zero = true;
    for (int i = 0; i < 15; ++i) {
        if (b[i] != 0) { first15Zero = false; break; }
    }
    if (first15Zero && b[15] == 1) return false;              // ::1 (loopback)

    if ((b[0] & 0xFEU) == 0xFCU) return false;                // fc00::/7 (ULA)
    if (b[0] == 0xFEU && (b[1] & 0xC0U) == 0x80U) return false; // fe80::/10 (link-local)
    if (b[0] == 0xFEU && (b[1] & 0xC0U) == 0xC0U) return false; // fec0::/10 (site-local)
    if (b[0] == 0xFFU) return false;                          // ff00::/8 (multicast)

    // IPv4-mapped ::ffff:0:0/96
    bool first10Zero = true;
    for (int i = 0; i < 10; ++i) {
        if (b[i] != 0) { first10Zero = false; break; }
    }
    if (first10Zero && b[10] == 0xFFU && b[11] == 0xFFU) {
        const uint32_t mapped =
            (static_cast<uint32_t>(b[12]) << 24) |
            (static_cast<uint32_t>(b[13]) << 16) |
            (static_cast<uint32_t>(b[14]) << 8) |
            static_cast<uint32_t>(b[15]);
        return isPublicIpv4(mapped);
    }

    // Deprecated IPv4-compatible ::/96
    if (first10Zero && b[10] == 0 && b[11] == 0) {
        return false;
    }

    // NAT64 well-known prefix 64:ff9b::/96
    if (b[0] == 0x00U && b[1] == 0x64U && b[2] == 0xFFU && b[3] == 0x9BU) {
        bool midZero = true;
        for (int i = 4; i < 12; ++i) {
            if (b[i] != 0) { midZero = false; break; }
        }
        if (midZero) {
            const uint32_t embedded =
                (static_cast<uint32_t>(b[12]) << 24) |
                (static_cast<uint32_t>(b[13]) << 16) |
                (static_cast<uint32_t>(b[14]) << 8) |
                static_cast<uint32_t>(b[15]);
            return isPublicIpv4(embedded);
        }
    }

    // 6to4 prefix 2002::/16
    if (b[0] == 0x20U && b[1] == 0x02U) {
        const uint32_t embedded =
            (static_cast<uint32_t>(b[2]) << 24) |
            (static_cast<uint32_t>(b[3]) << 16) |
            (static_cast<uint32_t>(b[4]) << 8) |
            static_cast<uint32_t>(b[5]);
        return isPublicIpv4(embedded);
    }

    return true;
}

bool isBlockedHostname(const wstring& lowerHost) {
    if (lowerHost.empty()) return true;
    if (lowerHost == L"localhost") return true;
    if (endsWithWide(lowerHost, L".localhost")) return true;
    if (endsWithWide(lowerHost, L".local")) return true;
    if (endsWithWide(lowerHost, L".internal")) return true;
    return false;
}

bool isStrictLocalhost(const wstring& rawHost) {
    const wstring lower = toLowerAscii(rawHost);
    return lower == L"127.0.0.1" || lower == L"localhost";
}

bool isPublicHostEx(const wstring& rawHost, wstring& resolvedIpOut,
                    uint32_t* ipv4NetOrderOut, wstring& errorOut, bool requireIpv4) {
    resolvedIpOut.clear();
    if (ipv4NetOrderOut) *ipv4NetOrderOut = 0;

    wstring clean = rawHost;
    if (clean.size() >= 2 && clean.front() == L'[' && clean.back() == L']') {
        clean = clean.substr(1, clean.size() - 2);
    }
    if (!clean.empty() && clean.back() == L'.') {
        clean.pop_back();
    }
    if (clean.empty() || clean.size() > 253) {
        errorOut = L"主机名无效。";
        return false;
    }
    for (wchar_t ch : clean) {
        if (ch <= 0x20 || ch == L'/' || ch == L'\\' || ch == L'@' || ch == L'?' ||
            ch == L'#' || ch == L'%' || ch == L'|' || ch == L'"' || ch == L'\'' ||
            ch == L'<' || ch == L'>' || ch == L';') {
            errorOut = L"主机名包含非法字符。";
            return false;
        }
    }

    const wstring lower = toLowerAscii(clean);
    if (isBlockedHostname(lower)) {
        errorOut = L"安全限制：已阻止访问本机回环或内网地址（" + clean + L"）。";
        return false;
    }

    if (!ensureWinsock()) {
        errorOut = L"无法初始化系统网络组件（Winsock）。";
        return false;
    }

    ADDRINFOW hints{};
    hints.ai_family = AF_UNSPEC;
    hints.ai_socktype = SOCK_STREAM;
    ADDRINFOW* res = nullptr;
    const int rc = GetAddrInfoW(clean.c_str(), nullptr, &hints, &res);
    if (rc != 0 || !res) {
        errorOut = L"无法解析主机名：" + clean;
        return false;
    }

    size_t addrCount = 0;
    bool hasIpv4 = false;
    uint32_t firstIpv4Net = 0;
    wstring firstIpv4Str;
    wstring firstIpv6Str;

    for (ADDRINFOW* p = res; p != nullptr; p = p->ai_next) {
        ++addrCount;
        if (p->ai_family == AF_INET && p->ai_addrlen >= sizeof(sockaddr_in)) {
            const auto* sin = reinterpret_cast<const sockaddr_in*>(p->ai_addr);
            const uint32_t hostOrder = ntohl(sin->sin_addr.S_un.S_addr);
            if (!isPublicIpv4(hostOrder)) {
                FreeAddrInfoW(res);
                errorOut = L"安全限制：已阻止访问本机回环或内网地址（" + clean + L"）。";
                return false;
            }
            if (!hasIpv4) {
                wchar_t buf[INET_ADDRSTRLEN]{};
                if (InetNtopW(AF_INET, const_cast<IN_ADDR*>(&sin->sin_addr), buf, std::size(buf))) {
                    firstIpv4Str = buf;
                    firstIpv4Net = sin->sin_addr.S_un.S_addr;
                    hasIpv4 = true;
                }
            }
        } else if (p->ai_family == AF_INET6 && p->ai_addrlen >= sizeof(sockaddr_in6)) {
            const auto* sin6 = reinterpret_cast<const sockaddr_in6*>(p->ai_addr);
            if (!isPublicIpv6(sin6->sin6_addr.u.Byte)) {
                FreeAddrInfoW(res);
                errorOut = L"安全限制：已阻止访问本机回环或内网地址（" + clean + L"）。";
                return false;
            }
            if (firstIpv6Str.empty()) {
                wchar_t buf[INET6_ADDRSTRLEN]{};
                if (InetNtopW(AF_INET6, const_cast<IN6_ADDR*>(&sin6->sin6_addr), buf, std::size(buf))) {
                    firstIpv6Str = buf;
                }
            }
        } else {
            FreeAddrInfoW(res);
            errorOut = L"安全限制：不支持的目标地址类型。";
            return false;
        }
    }

    FreeAddrInfoW(res);

    if (addrCount == 0) {
        errorOut = L"未解析到目标主机地址：" + clean;
        return false;
    }
    if (requireIpv4 && !hasIpv4) {
        errorOut = L"未解析到可用的公网 IPv4 地址：" + clean;
        return false;
    }

    if (hasIpv4) {
        resolvedIpOut = firstIpv4Str;
        if (ipv4NetOrderOut) *ipv4NetOrderOut = firstIpv4Net;
    } else {
        resolvedIpOut = firstIpv6Str;
    }
    return !resolvedIpOut.empty();
}

bool isPublicHost(const wstring& host, wstring& resolvedIpOut) {
    wstring ignoredError;
    return isPublicHostEx(host, resolvedIpOut, nullptr, ignoredError, false);
}

// ---- URL parsing & redirect resolution ----

struct CrackedUrl {
    bool isHttps = false;
    wstring host;
    INTERNET_PORT port = 0;
    wstring path;
};

bool crackHttpUrl(const wstring& url, CrackedUrl& out, wstring& errorOut) {
    if (url.empty() || url.size() > 4096) {
        errorOut = L"请求 URL 无效或过长。";
        return false;
    }
    for (wchar_t ch : url) {
        if (ch <= 0x20) {
            errorOut = L"请求 URL 包含非法空白或控制字符。";
            return false;
        }
    }
    URL_COMPONENTSW parts{};
    parts.dwStructSize = sizeof(parts);
    wchar_t hostBuf[512]{};
    wchar_t pathBuf[4096]{};
    wchar_t userBuf[64]{};
    wchar_t passBuf[64]{};
    parts.lpszHostName = hostBuf;
    parts.dwHostNameLength = static_cast<DWORD>(std::size(hostBuf));
    parts.lpszUrlPath = pathBuf;
    parts.dwUrlPathLength = static_cast<DWORD>(std::size(pathBuf));
    parts.lpszUserName = userBuf;
    parts.dwUserNameLength = static_cast<DWORD>(std::size(userBuf));
    parts.lpszPassword = passBuf;
    parts.dwPasswordLength = static_cast<DWORD>(std::size(passBuf));

    if (!WinHttpCrackUrl(url.c_str(), static_cast<DWORD>(url.size()), 0, &parts)) {
        errorOut = L"无法解析请求 URL。";
        return false;
    }
    if (parts.nScheme != INTERNET_SCHEME_HTTP && parts.nScheme != INTERNET_SCHEME_HTTPS) {
        errorOut = L"仅允许 http:// 或 https:// 协议。";
        return false;
    }
    if (parts.dwUserNameLength > 0 || parts.dwPasswordLength > 0) {
        errorOut = L"安全限制：不允许在 URL 中嵌入用户名或密码。";
        return false;
    }
    if (parts.dwHostNameLength == 0) {
        errorOut = L"请求 URL 缺少主机名。";
        return false;
    }

    out.isHttps = (parts.nScheme == INTERNET_SCHEME_HTTPS);
    out.host.assign(hostBuf, parts.dwHostNameLength);
    out.port = parts.nPort;
    out.path.assign(pathBuf, parts.dwUrlPathLength);
    const size_t hashPos = out.path.find(L'#');
    if (hashPos != wstring::npos) out.path.resize(hashPos);
    if (out.path.empty()) out.path = L"/";
    return true;
}

wstring buildOrigin(const CrackedUrl& u) {
    const bool isDefaultPort = (u.isHttps && u.port == INTERNET_DEFAULT_HTTPS_PORT) ||
                               (!u.isHttps && u.port == INTERNET_DEFAULT_HTTP_PORT);
    wstring baseOrigin = (u.isHttps ? L"https://" : L"http://") + u.host;
    if (!isDefaultPort && u.port != 0) {
        baseOrigin += L":" + std::to_wstring(u.port);
    }
    return baseOrigin;
}

wstring resolveRedirectUrl(const CrackedUrl& base, const wstring& rawLocation) {
    const wstring loc = trimWide(rawLocation);
    if (loc.empty()) return {};
    const wstring lower = toLowerAscii(loc);
    if (lower.rfind(L"http://", 0) == 0 || lower.rfind(L"https://", 0) == 0) {
        return loc;
    }
    if (loc.rfind(L"//", 0) == 0) {
        return (base.isHttps ? L"https:" : L"http:") + loc;
    }
    const size_t colonPos = loc.find(L':');
    const size_t delimPos = loc.find_first_of(L"/?#");
    if (colonPos != wstring::npos && (delimPos == wstring::npos || colonPos < delimPos)) {
        // Explicit non-HTTP scheme (e.g. file:, ftp:, gopher:) -> let crackHttpUrl reject it
        return loc;
    }
    const wstring baseOrigin = buildOrigin(base);
    if (loc[0] == L'/') {
        return baseOrigin + loc;
    }
    wstring basePath = base.path;
    const size_t qPos = basePath.find(L'?');
    if (qPos != wstring::npos) basePath.resize(qPos);
    const size_t lastSlash = basePath.rfind(L'/');
    if (lastSlash != wstring::npos) {
        basePath.resize(lastSlash + 1);
    } else {
        basePath = L"/";
    }
    return baseOrigin + basePath + loc;
}

// ---- WinHTTP helpers (persistent shared session pool) ----

HINTERNET getSharedWinHttpSession() {
    std::lock_guard<std::mutex> lock(sessionMutex);
    if (shuttingDown.load()) return nullptr;
    if (sharedSession) return sharedSession;

    constexpr wchar_t agent[] = L"MacDeck/14.2";
    HINTERNET session = WinHttpOpen(
        agent, WINHTTP_ACCESS_TYPE_AUTOMATIC_PROXY,
        WINHTTP_NO_PROXY_NAME, WINHTTP_NO_PROXY_BYPASS, 0);
    if (!session) {
        session = WinHttpOpen(
            agent, WINHTTP_ACCESS_TYPE_DEFAULT_PROXY,
            WINHTTP_NO_PROXY_NAME, WINHTTP_NO_PROXY_BYPASS, 0);
    }
    if (!session) return nullptr;

    WinHttpSetTimeouts(session, 10000, 10000, 10000, 15000);
    DWORD protocols = WINHTTP_FLAG_SECURE_PROTOCOL_TLS1_2 | WINHTTP_FLAG_SECURE_PROTOCOL_TLS1_3;
    if (!WinHttpSetOption(session, WINHTTP_OPTION_SECURE_PROTOCOLS, &protocols, sizeof(protocols))) {
        protocols = WINHTTP_FLAG_SECURE_PROTOCOL_TLS1_2;
        WinHttpSetOption(session, WINHTTP_OPTION_SECURE_PROTOCOLS, &protocols, sizeof(protocols));
    }
    sharedSession = session;
    return sharedSession;
}

void closeSharedWinHttpSession() {
    HINTERNET toClose = nullptr;
    {
        std::lock_guard<std::mutex> lock(sessionMutex);
        toClose = sharedSession;
        sharedSession = nullptr;
    }
    if (toClose) WinHttpCloseHandle(toClose);
}

wstring queryHeaderString(HINTERNET request, DWORD queryFlag) {
    DWORD needed = 0;
    WinHttpQueryHeaders(request, queryFlag, WINHTTP_HEADER_NAME_BY_INDEX,
                        nullptr, &needed, WINHTTP_NO_HEADER_INDEX);
    if (GetLastError() != ERROR_INSUFFICIENT_BUFFER || needed == 0 || needed > 65536) {
        return {};
    }
    wstring buf(needed / sizeof(wchar_t), L'\0');
    if (!WinHttpQueryHeaders(request, queryFlag, WINHTTP_HEADER_NAME_BY_INDEX,
                             buf.data(), &needed, WINHTTP_NO_HEADER_INDEX)) {
        return {};
    }
    buf.resize(needed / sizeof(wchar_t));
    while (!buf.empty() && buf.back() == L'\0') buf.pop_back();
    return buf;
}

std::map<wstring, wstring> parseRawHeaders(const wstring& raw) {
    std::map<wstring, wstring> headers;
    size_t pos = 0;
    bool firstLine = true;
    while (pos < raw.size() && headers.size() < 64) {
        size_t eol = raw.find(L"\r\n", pos);
        if (eol == wstring::npos) eol = raw.size();
        const wstring line = raw.substr(pos, eol - pos);
        pos = (eol + 2 <= raw.size()) ? (eol + 2) : raw.size();
        if (firstLine) {
            firstLine = false;
            continue; // Skip HTTP/1.1 200 OK status line
        }
        if (line.empty()) continue;
        const size_t colon = line.find(L':');
        if (colon == wstring::npos || colon == 0) continue;
        const wstring key = trimWide(line.substr(0, colon));
        const wstring val = trimWide(line.substr(colon + 1));
        if (key.empty()) continue;
        auto it = headers.find(key);
        if (it == headers.end()) {
            headers[key] = val.substr(0, 1024);
        } else if (it->second.size() + val.size() + 2 <= 1024) {
            it->second += L", " + val;
        }
    }
    return headers;
}

// ---- Op 1: fetch ----

void handleFetch(const wstring& reqId, const wstring& payload) {
    const size_t sep = payload.find(L'|');
    if (sep == wstring::npos) {
        enqueueError(reqId, L"fetch 参数格式错误，应为 <METHOD>|<URL>。");
        return;
    }
    wstring method = toUpperAscii(trimWide(payload.substr(0, sep)));
    wstring currentUrl = trimWide(payload.substr(sep + 1));
    if (method != L"GET" && method != L"HEAD") {
        enqueueError(reqId, L"fetch 仅支持 GET 或 HEAD 方法。");
        return;
    }

    HINTERNET session = getSharedWinHttpSession();
    if (!session) {
        enqueueError(reqId, L"无法初始化系统 WinHTTP 会话。");
        return;
    }

    const ULONGLONG tStart = GetTickCount64();
    bool ok = false;
    wstring error;
    DWORD finalStatus = 0;
    wstring finalStatusText;
    wstring contentType;
    std::map<wstring, wstring> respHeaders;
    string bodyBytes;
    bool truncated = false;

    for (int hop = 0; hop <= maxRedirectHops; ++hop) {
        if (shuttingDown.load()) {
            error = L"请求已中止。";
            break;
        }
        CrackedUrl parsed;
        if (!crackHttpUrl(currentUrl, parsed, error)) break;

        wstring resolvedIp;
        if (!isPublicHostEx(parsed.host, resolvedIp, nullptr, error, false)) break;

        HINTERNET connect = WinHttpConnect(session, parsed.host.c_str(), parsed.port, 0);
        if (!connect) {
            error = L"无法连接到服务器：" + parsed.host;
            break;
        }

        const DWORD reqFlags = parsed.isHttps ? WINHTTP_FLAG_SECURE : 0;
        HINTERNET rawReq = WinHttpOpenRequest(
            connect, method.c_str(), parsed.path.c_str(), nullptr,
            WINHTTP_NO_REFERER, WINHTTP_DEFAULT_ACCEPT_TYPES, reqFlags);
        if (!rawReq) {
            WinHttpCloseHandle(connect);
            error = L"无法创建 HTTP 请求。";
            break;
        }

        auto trackedReq = registerHttpHandle(rawReq);
        if (!trackedReq) {
            WinHttpCloseHandle(connect);
            error = L"请求已中止。";
            break;
        }

        WinHttpSetTimeouts(rawReq, 10000, 10000, 10000, 10000);
        DWORD redirectPolicy = WINHTTP_OPTION_REDIRECT_POLICY_NEVER;
        WinHttpSetOption(rawReq, WINHTTP_OPTION_REDIRECT_POLICY, &redirectPolicy, sizeof(redirectPolicy));
        DWORD decomp = WINHTTP_DECOMPRESSION_FLAG_ALL;
        WinHttpSetOption(rawReq, WINHTTP_OPTION_DECOMPRESSION, &decomp, sizeof(decomp));

        const BOOL sent = WinHttpSendRequest(
            rawReq, WINHTTP_NO_ADDITIONAL_HEADERS, 0,
            WINHTTP_NO_REQUEST_DATA, 0, 0, 0);
        const BOOL received = sent && WinHttpReceiveResponse(rawReq, nullptr);

        if (!received) {
            const DWORD errCode = GetLastError();
            closeHttpHandle(trackedReq);
            WinHttpCloseHandle(connect);
            error = shuttingDown.load()
                ? L"请求已中止。"
                : (L"无法获取服务器响应（WinHTTP 错误 " + std::to_wstring(errCode) + L"）。");
            break;
        }

        DWORD status = 0;
        DWORD statusSize = sizeof(status);
        WinHttpQueryHeaders(
            rawReq, WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER,
            WINHTTP_HEADER_NAME_BY_INDEX, &status, &statusSize, WINHTTP_NO_HEADER_INDEX);

        if (status == 301 || status == 302 || status == 303 || status == 307 || status == 308) {
            const wstring location = queryHeaderString(rawReq, WINHTTP_QUERY_LOCATION);
            closeHttpHandle(trackedReq);
            WinHttpCloseHandle(connect);

            if (location.empty()) {
                error = L"服务器返回重定向状态码 " + std::to_wstring(status) + L"，但缺少 Location 头。";
                break;
            }
            if (hop == maxRedirectHops) {
                error = L"HTTP 重定向次数超过上限（5 次）。";
                break;
            }
            currentUrl = resolveRedirectUrl(parsed, location);
            if (status == 303 && method != L"HEAD") method = L"GET";
            continue;
        }

        finalStatus = status;
        finalStatusText = queryHeaderString(rawReq, WINHTTP_QUERY_STATUS_TEXT);
        contentType = queryHeaderString(rawReq, WINHTTP_QUERY_CONTENT_TYPE);
        respHeaders = parseRawHeaders(queryHeaderString(rawReq, WINHTTP_QUERY_RAW_HEADERS_CRLF));

        bool readOk = true;
        if (method != L"HEAD") {
            std::vector<char> chunk(16384);
            for (;;) {
                if (shuttingDown.load()) {
                    readOk = false;
                    error = L"请求已中止。";
                    break;
                }
                DWORD avail = 0;
                if (!WinHttpQueryDataAvailable(rawReq, &avail)) {
                    readOk = false;
                    error = L"读取 HTTP 响应数据时连接中断。";
                    break;
                }
                if (avail == 0) break;
                const DWORD toRead = std::min<DWORD>(avail, static_cast<DWORD>(chunk.size()));
                DWORD read = 0;
                if (!WinHttpReadData(rawReq, chunk.data(), toRead, &read)) {
                    readOk = false;
                    error = L"读取 HTTP 响应数据失败。";
                    break;
                }
                if (read == 0) break;
                if (bodyBytes.size() + read > maxFetchBytes) {
                    const size_t remain = maxFetchBytes - bodyBytes.size();
                    if (remain > 0) bodyBytes.append(chunk.data(), remain);
                    trimIncompleteUtf8Tail(bodyBytes);
                    truncated = true;
                    break;
                }
                bodyBytes.append(chunk.data(), read);
            }
        }

        closeHttpHandle(trackedReq);
        WinHttpCloseHandle(connect);
        ok = readOk;
        break;
    }

    if (!ok) {
        enqueueError(reqId, error.empty() ? L"HTTP 请求失败。" : error);
        return;
    }

    const ULONGLONG elapsedMs = GetTickCount64() - tStart;
    wstring json = L"{";
    json += L"\"status\":" + std::to_wstring(finalStatus);
    json += L",\"statusText\":\"" + jsonEscape(finalStatusText) + L"\"";
    json += L",\"finalUrl\":\"" + jsonEscape(currentUrl) + L"\"";
    json += L",\"contentType\":\"" + jsonEscape(contentType) + L"\"";
    json += L",\"headers\":{";
    bool firstHeader = true;
    for (const auto& kv : respHeaders) {
        if (!firstHeader) json += L",";
        firstHeader = false;
        json += L"\"" + jsonEscape(kv.first) + L"\":\"" + jsonEscape(kv.second) + L"\"";
    }
    json += L"}";
    json += L",\"body\":\"" + jsonEscape(utf8ToWide(bodyBytes)) + L"\"";
    json += L",\"truncated\":" + wstring(truncated ? L"true" : L"false");
    json += L",\"bytes\":" + std::to_wstring(bodyBytes.size());
    json += L",\"ms\":" + std::to_wstring(elapsedMs);
    json += L"}";
    enqueueOk(reqId, json);
}

// ---- Op 2: ping ----

void handlePing(const wstring& reqId, const wstring& payload) {
    wstring host = trimWide(payload);
    int count = 4;
    const size_t sep = payload.find(L'|');
    if (sep != wstring::npos) {
        host = trimWide(payload.substr(0, sep));
        const wstring countStr = trimWide(payload.substr(sep + 1));
        if (!countStr.empty()) {
            count = _wtoi(countStr.c_str());
        }
    }
    count = std::clamp(count, 1, 4);

    wstring resolvedIp;
    uint32_t ipv4Net = 0;
    wstring error;
    if (!isPublicHostEx(host, resolvedIp, &ipv4Net, error, true)) {
        enqueueError(reqId, error);
        return;
    }

    HANDLE icmp = IcmpCreateFile();
    if (icmp == INVALID_HANDLE_VALUE) {
        enqueueError(reqId, L"无法初始化系统 ICMP 组件。");
        return;
    }

    char sendData[32];
    static constexpr char pattern[] = "MacDeckPingPayload0123456789abcd";
    std::copy_n(pattern, 32, sendData);
    std::vector<BYTE> replyBuf(sizeof(ICMP_ECHO_REPLY) + sizeof(sendData) + 64, 0);

    int sent = 0;
    int received = 0;
    uint64_t sumMs = 0;
    DWORD minMs = 0;
    DWORD maxMs = 0;

    wstring repliesJson = L"[";
    for (int seq = 1; seq <= count; ++seq) {
        if (shuttingDown.load()) break;
        ++sent;
        std::fill(replyBuf.begin(), replyBuf.end(), static_cast<BYTE>(0));
        const DWORD ret = IcmpSendEcho(
            icmp, static_cast<IPAddr>(ipv4Net),
            sendData, static_cast<WORD>(sizeof(sendData)),
            nullptr, replyBuf.data(), static_cast<DWORD>(replyBuf.size()), 2500);

        bool replyOk = false;
        DWORD rttMs = 0;
        unsigned ttl = 0;
        if (ret > 0) {
            const auto* reply = reinterpret_cast<const ICMP_ECHO_REPLY*>(replyBuf.data());
            if (reply->Status == IP_SUCCESS) {
                replyOk = true;
                rttMs = reply->RoundTripTime;
                ttl = static_cast<unsigned>(reply->Options.Ttl);
                if (received == 0 || rttMs < minMs) minMs = rttMs;
                if (received == 0 || rttMs > maxMs) maxMs = rttMs;
                sumMs += rttMs;
                ++received;
            }
        }

        if (seq > 1) repliesJson += L",";
        repliesJson += L"{\"seq\":" + std::to_wstring(seq) +
                       L",\"ok\":" + wstring(replyOk ? L"true" : L"false") +
                       L",\"rttMs\":" + std::to_wstring(rttMs) +
                       L",\"ttl\":" + std::to_wstring(ttl) + L"}";

        if (seq < count && !sleepInterruptible(200)) break;
    }
    repliesJson += L"]";

    IcmpCloseHandle(icmp);

    if (shuttingDown.load()) return;

    const uint64_t avgMs = received > 0 ? ((sumMs + static_cast<uint64_t>(received / 2)) / static_cast<uint64_t>(received)) : 0;
    wstring json = L"{";
    json += L"\"host\":\"" + jsonEscape(host) + L"\"";
    json += L",\"ip\":\"" + jsonEscape(resolvedIp) + L"\"";
    json += L",\"sent\":" + std::to_wstring(sent);
    json += L",\"received\":" + std::to_wstring(received);
    json += L",\"minMs\":" + std::to_wstring(received > 0 ? minMs : 0);
    json += L",\"avgMs\":" + std::to_wstring(avgMs);
    json += L",\"maxMs\":" + std::to_wstring(received > 0 ? maxMs : 0);
    json += L",\"replies\":" + repliesJson;
    json += L"}";
    enqueueOk(reqId, json);
}

// ---- Op 3: dns ----

bool isValidAsciiDomainName(const wstring& host) {
    if (host.empty() || host.size() > 253) return false;
    if (host.front() == L'.' || host.front() == L'-' || host.back() == L'-') return false;
    wchar_t prev = L'\0';
    for (wchar_t ch : host) {
        const bool ok = (ch >= L'a' && ch <= L'z') || (ch >= L'A' && ch <= L'Z') ||
                        (ch >= L'0' && ch <= L'9') || ch == L'.' || ch == L'-';
        if (!ok) return false;
        if (ch == L'.' && prev == L'.') return false;
        prev = ch;
    }
    return true;
}

wstring dnsTypeName(WORD t) {
    switch (t) {
        case DNS_TYPE_A: return L"A";
        case DNS_TYPE_AAAA: return L"AAAA";
        case DNS_TYPE_CNAME: return L"CNAME";
        case DNS_TYPE_MX: return L"MX";
        case DNS_TYPE_TEXT: return L"TXT";
        case DNS_TYPE_NS: return L"NS";
        default: return std::to_wstring(t);
    }
}

void handleDns(const wstring& reqId, const wstring& payload) {
    wstring host = trimWide(payload);
    wstring typeStr = L"A";
    const size_t sep = payload.find(L'|');
    if (sep != wstring::npos) {
        host = trimWide(payload.substr(0, sep));
        const wstring rawType = toUpperAscii(trimWide(payload.substr(sep + 1)));
        if (!rawType.empty()) typeStr = rawType;
    }

    wstring normalized = host;
    if (!normalized.empty() && normalized.back() == L'.') normalized.pop_back();
    if (!isValidAsciiDomainName(normalized)) {
        enqueueError(reqId, L"无效的域名格式。");
        return;
    }
    if (isBlockedHostname(toLowerAscii(normalized))) {
        enqueueError(reqId, L"安全限制：已阻止查询本机或内网域名（" + normalized + L"）。");
        return;
    }

    WORD wType = 0;
    if (typeStr == L"A") wType = DNS_TYPE_A;
    else if (typeStr == L"AAAA") wType = DNS_TYPE_AAAA;
    else if (typeStr == L"CNAME") wType = DNS_TYPE_CNAME;
    else if (typeStr == L"MX") wType = DNS_TYPE_MX;
    else if (typeStr == L"TXT") wType = DNS_TYPE_TEXT;
    else if (typeStr == L"NS") wType = DNS_TYPE_NS;
    else {
        enqueueError(reqId, L"不支持的 DNS 记录类型（仅支持 A/AAAA/CNAME/MX/TXT/NS）。");
        return;
    }

    PDNS_RECORDW records = nullptr;
    const DNS_STATUS status = DnsQuery_W(
        normalized.c_str(), wType, DNS_QUERY_STANDARD, nullptr, &records, nullptr);

    wstring recordsJson = L"[";
    if (status == ERROR_SUCCESS && records) {
        bool first = true;
        for (PDNS_RECORDW r = records; r != nullptr; r = r->pNext) {
            if (r->Flags.S.Section >= DnsSectionAuthority) continue;
            if (r->wType != wType && r->wType != DNS_TYPE_CNAME) continue;
            wstring value;
            if (r->wType == DNS_TYPE_A) {
                IN_ADDR addr{};
                addr.S_un.S_addr = r->Data.A.IpAddress;
                wchar_t buf[INET_ADDRSTRLEN]{};
                if (InetNtopW(AF_INET, &addr, buf, std::size(buf))) value = buf;
            } else if (r->wType == DNS_TYPE_AAAA) {
                IN6_ADDR addr6{};
                static_assert(sizeof(addr6.u.Byte) == sizeof(r->Data.AAAA.Ip6Address.IP6Byte));
                std::copy_n(r->Data.AAAA.Ip6Address.IP6Byte, 16, addr6.u.Byte);
                wchar_t buf[INET6_ADDRSTRLEN]{};
                if (InetNtopW(AF_INET6, &addr6, buf, std::size(buf))) value = buf;
            } else if (r->wType == DNS_TYPE_CNAME) {
                if (r->Data.CNAME.pNameHost) value = r->Data.CNAME.pNameHost;
            } else if (r->wType == DNS_TYPE_NS) {
                if (r->Data.NS.pNameHost) value = r->Data.NS.pNameHost;
            } else if (r->wType == DNS_TYPE_MX) {
                value = std::to_wstring(r->Data.MX.wPreference) + L" " +
                        (r->Data.MX.pNameExchange ? wstring(r->Data.MX.pNameExchange) : wstring());
            } else if (r->wType == DNS_TYPE_TEXT) {
                for (DWORD i = 0; i < r->Data.TXT.dwStringCount; ++i) {
                    if (i > 0) value += L" ";
                    if (r->Data.TXT.pStringArray[i]) value += r->Data.TXT.pStringArray[i];
                }
            }
            if (value.empty()) continue;
            if (!first) recordsJson += L",";
            first = false;
            const wstring recName = r->pName ? wstring(r->pName) : normalized;
            recordsJson += L"{\"name\":\"" + jsonEscape(recName) +
                           L"\",\"type\":\"" + dnsTypeName(r->wType) +
                           L"\",\"ttl\":" + std::to_wstring(r->dwTtl) +
                           L",\"value\":\"" + jsonEscape(value) + L"\"}";
        }
    }
    if (records) {
        DnsRecordListFree(records, DnsFreeRecordList);
    }
    recordsJson += L"]";

    if (status != ERROR_SUCCESS && status != DNS_INFO_NO_RECORDS) {
        if (status == DNS_ERROR_RCODE_NAME_ERROR) {
            enqueueError(reqId, L"DNS 查询失败：域名不存在（NXDOMAIN）。");
        } else {
            enqueueError(reqId, L"DNS 查询失败（错误码 " + std::to_wstring(static_cast<unsigned long>(status)) + L"）。");
        }
        return;
    }

    wstring json = L"{";
    json += L"\"host\":\"" + jsonEscape(normalized) + L"\"";
    json += L",\"type\":\"" + typeStr + L"\"";
    json += L",\"records\":" + recordsJson;
    json += L"}";
    enqueueOk(reqId, json);
}

// ---- Op 4: whois ----

bool tcpWhoisQuery(const wstring& server, const string& query, string& responseOut, wstring& errorOut) {
    responseOut.clear();
    wstring resolvedIp;
    if (!isPublicHostEx(server, resolvedIp, nullptr, errorOut, false)) {
        return false;
    }

    ADDRINFOW hints{};
    hints.ai_family = AF_UNSPEC;
    hints.ai_socktype = SOCK_STREAM;
    hints.ai_protocol = IPPROTO_TCP;
    ADDRINFOW* res = nullptr;
    if (GetAddrInfoW(server.c_str(), L"43", &hints, &res) != 0 || !res) {
        errorOut = L"无法解析 WHOIS 服务器地址：" + server;
        return false;
    }

    // Re-validate every resolved address right before connecting
    ADDRINFOW* chosen = nullptr;
    for (ADDRINFOW* p = res; p != nullptr; p = p->ai_next) {
        if (p->ai_family == AF_INET && p->ai_addrlen >= sizeof(sockaddr_in)) {
            const auto* sin = reinterpret_cast<const sockaddr_in*>(p->ai_addr);
            if (!isPublicIpv4(ntohl(sin->sin_addr.S_un.S_addr))) {
                FreeAddrInfoW(res);
                errorOut = L"安全限制：WHOIS 服务器解析到非公网地址。";
                return false;
            }
            if (!chosen) chosen = p;
        } else if (p->ai_family == AF_INET6 && p->ai_addrlen >= sizeof(sockaddr_in6)) {
            const auto* sin6 = reinterpret_cast<const sockaddr_in6*>(p->ai_addr);
            if (!isPublicIpv6(sin6->sin6_addr.u.Byte)) {
                FreeAddrInfoW(res);
                errorOut = L"安全限制：WHOIS 服务器解析到非公网地址。";
                return false;
            }
            if (!chosen) chosen = p;
        }
    }
    if (!chosen) {
        FreeAddrInfoW(res);
        errorOut = L"未找到可用的 WHOIS 服务器地址。";
        return false;
    }

    SOCKET rawSock = socket(chosen->ai_family, chosen->ai_socktype, chosen->ai_protocol);
    if (rawSock == INVALID_SOCKET) {
        FreeAddrInfoW(res);
        errorOut = L"无法创建 TCP 套接字。";
        return false;
    }

    auto tracked = registerSocketHandle(rawSock);
    if (!tracked) {
        FreeAddrInfoW(res);
        errorOut = L"请求已中止。";
        return false;
    }

    u_long nonBlocking = 1;
    ioctlsocket(rawSock, FIONBIO, &nonBlocking);

    const ULONGLONG deadline = GetTickCount64() + 8000ULL;
    const int connRc = connect(rawSock, chosen->ai_addr, static_cast<int>(chosen->ai_addrlen));
    FreeAddrInfoW(res);

    if (connRc == SOCKET_ERROR) {
        const int wsaErr = WSAGetLastError();
        if (wsaErr != WSAEWOULDBLOCK && wsaErr != WSAEINPROGRESS) {
            closeSocketHandle(tracked);
            errorOut = L"无法连接 WHOIS 服务器：" + server;
            return false;
        }
        bool connected = false;
        while (!shuttingDown.load()) {
            const ULONGLONG now = GetTickCount64();
            if (now >= deadline) break;
            const ULONGLONG sliceMs = std::min<ULONGLONG>(250ULL, deadline - now);
            fd_set writeSet;
            fd_set errSet;
            FD_ZERO(&writeSet);
            FD_ZERO(&errSet);
            FD_SET(rawSock, &writeSet);
            FD_SET(rawSock, &errSet);
            timeval tv{};
            tv.tv_sec = static_cast<long>(sliceMs / 1000ULL);
            tv.tv_usec = static_cast<long>((sliceMs % 1000ULL) * 1000ULL);
            const int sel = select(0, nullptr, &writeSet, &errSet, &tv);
            if (sel < 0) break;
            if (sel > 0) {
                if (FD_ISSET(rawSock, &writeSet) && !FD_ISSET(rawSock, &errSet)) {
                    int soErr = 0;
                    int soLen = sizeof(soErr);
                    if (getsockopt(rawSock, SOL_SOCKET, SO_ERROR, reinterpret_cast<char*>(&soErr), &soLen) == 0 && soErr == 0) {
                        connected = true;
                    }
                }
                break;
            }
        }
        if (!connected) {
            closeSocketHandle(tracked);
            errorOut = shuttingDown.load() ? L"请求已中止。" : (L"连接 WHOIS 服务器超时：" + server);
            return false;
        }
    }

    const string line = query + "\r\n";
    size_t totalSent = 0;
    while (totalSent < line.size() && !shuttingDown.load()) {
        const ULONGLONG now = GetTickCount64();
        if (now >= deadline) {
            closeSocketHandle(tracked);
            errorOut = L"向 WHOIS 服务器发送查询超时。";
            return false;
        }
        const int sent = send(rawSock, line.data() + totalSent, static_cast<int>(line.size() - totalSent), 0);
        if (sent > 0) {
            totalSent += static_cast<size_t>(sent);
        } else if (sent == SOCKET_ERROR && WSAGetLastError() == WSAEWOULDBLOCK) {
            fd_set writeSet;
            FD_ZERO(&writeSet);
            FD_SET(rawSock, &writeSet);
            timeval tv{0, 200000};
            select(0, nullptr, &writeSet, nullptr, &tv);
        } else {
            closeSocketHandle(tracked);
            errorOut = L"向 WHOIS 服务器发送查询失败。";
            return false;
        }
    }

    char buf[4096];
    while (!shuttingDown.load() && responseOut.size() < maxWhoisBytes) {
        const ULONGLONG now = GetTickCount64();
        if (now >= deadline) break;
        const ULONGLONG sliceMs = std::min<ULONGLONG>(250ULL, deadline - now);
        fd_set readSet;
        FD_ZERO(&readSet);
        FD_SET(rawSock, &readSet);
        timeval tv{};
        tv.tv_sec = static_cast<long>(sliceMs / 1000ULL);
        tv.tv_usec = static_cast<long>((sliceMs % 1000ULL) * 1000ULL);
        const int sel = select(0, &readSet, nullptr, nullptr, &tv);
        if (sel < 0) break;
        if (sel == 0) continue;
        const int got = recv(rawSock, buf, static_cast<int>(sizeof(buf)), 0);
        if (got <= 0) break;
        const size_t remain = maxWhoisBytes - responseOut.size();
        responseOut.append(buf, std::min<size_t>(static_cast<size_t>(got), remain));
    }

    closeSocketHandle(tracked);
    if (shuttingDown.load()) {
        errorOut = L"请求已中止。";
        return false;
    }
    return true;
}

wstring extractWhoisReferral(const string& ianaResponse) {
    std::istringstream iss(ianaResponse);
    string line;
    while (std::getline(iss, line)) {
        const string trimmed = trimNarrow(line);
        const string lower = toLowerAsciiNarrow(trimmed);
        string candidate;
        if (lower.rfind("refer:", 0) == 0) {
            candidate = trimNarrow(trimmed.substr(6));
        } else if (lower.rfind("whois:", 0) == 0) {
            candidate = trimNarrow(trimmed.substr(6));
        } else {
            continue;
        }
        const size_t spacePos = candidate.find_first_of(" \t");
        if (spacePos != string::npos) candidate.resize(spacePos);
        const wstring wide = utf8ToWide(candidate);
        if (isValidAsciiDomainName(wide) && wide.find(L'.') != wstring::npos) {
            return wide;
        }
    }
    return {};
}

void handleWhois(const wstring& reqId, const wstring& payload) {
    wstring domain = trimWide(payload);
    if (!domain.empty() && domain.back() == L'.') domain.pop_back();
    if (domain.size() < 3 || domain.find(L'.') == wstring::npos || !isValidAsciiDomainName(domain)) {
        enqueueError(reqId, L"无效的 WHOIS 域名格式。");
        return;
    }
    const wstring lowerDomain = toLowerAscii(domain);
    if (isBlockedHostname(lowerDomain)) {
        enqueueError(reqId, L"安全限制：已阻止查询本机或内网域名（" + domain + L"）。");
        return;
    }

    // Reject if user passed a private/reserved IPv4 literal
    IN_ADDR ipv4Test{};
    if (InetPtonW(AF_INET, domain.c_str(), &ipv4Test) == 1) {
        if (!isPublicIpv4(ntohl(ipv4Test.S_un.S_addr))) {
            enqueueError(reqId, L"安全限制：已阻止查询本机回环或内网地址（" + domain + L"）。");
            return;
        }
    }

    const wstring ianaServer = L"whois.iana.org";
    string ianaText;
    wstring error;
    if (!tcpWhoisQuery(ianaServer, wideToUtf8(lowerDomain), ianaText, error)) {
        enqueueError(reqId, error);
        return;
    }

    wstring finalServer = ianaServer;
    string finalText = ianaText;

    const wstring referral = extractWhoisReferral(ianaText);
    if (!referral.empty() && toLowerAscii(referral) != ianaServer) {
        wstring refIp;
        wstring refSsrfErr;
        if (!isPublicHostEx(referral, refIp, nullptr, refSsrfErr, false)) {
            enqueueError(reqId, refSsrfErr);
            return;
        }
        string refText;
        wstring refErr;
        if (tcpWhoisQuery(referral, wideToUtf8(lowerDomain), refText, refErr) && !trimNarrow(refText).empty()) {
            finalServer = referral;
            finalText = refText;
        }
    }

    wstring json = L"{";
    json += L"\"domain\":\"" + jsonEscape(lowerDomain) + L"\"";
    json += L",\"server\":\"" + jsonEscape(finalServer) + L"\"";
    json += L",\"text\":\"" + jsonEscape(utf8ToWide(finalText)) + L"\"";
    json += L"}";
    enqueueOk(reqId, json);
}

// ---- Op 5: speedtest ----

bool runSpeedtestUrl(const wstring& startUrl, uint64_t& bytesOut,
                     ULONGLONG& elapsedMsOut, ULONGLONG& latencyMsOut,
                     wstring& finalUrlOut, wstring& errorOut) {
    HINTERNET session = getSharedWinHttpSession();
    if (!session) {
        errorOut = L"无法初始化系统 WinHTTP 会话。";
        return false;
    }

    wstring currentUrl = startUrl;
    bool ok = false;

    for (int hop = 0; hop <= maxRedirectHops; ++hop) {
        if (shuttingDown.load()) {
            errorOut = L"测速已中止。";
            break;
        }
        CrackedUrl parsed;
        if (!crackHttpUrl(currentUrl, parsed, errorOut)) break;
        wstring resolvedIp;
        if (!isPublicHostEx(parsed.host, resolvedIp, nullptr, errorOut, false)) break;

        HINTERNET connect = WinHttpConnect(session, parsed.host.c_str(), parsed.port, 0);
        if (!connect) {
            errorOut = L"无法连接测速节点：" + parsed.host;
            break;
        }
        const DWORD reqFlags = parsed.isHttps ? WINHTTP_FLAG_SECURE : 0;
        HINTERNET rawReq = WinHttpOpenRequest(
            connect, L"GET", parsed.path.c_str(), nullptr,
            WINHTTP_NO_REFERER, WINHTTP_DEFAULT_ACCEPT_TYPES, reqFlags);
        if (!rawReq) {
            WinHttpCloseHandle(connect);
            errorOut = L"无法创建测速请求。";
            break;
        }
        auto tracked = registerHttpHandle(rawReq);
        if (!tracked) {
            WinHttpCloseHandle(connect);
            errorOut = L"测速已中止。";
            break;
        }
        WinHttpSetTimeouts(rawReq, 10000, 10000, 10000, 15000);
        DWORD redirectPolicy = WINHTTP_OPTION_REDIRECT_POLICY_NEVER;
        WinHttpSetOption(rawReq, WINHTTP_OPTION_REDIRECT_POLICY, &redirectPolicy, sizeof(redirectPolicy));

        const ULONGLONG tStart = GetTickCount64();
        const BOOL sent = WinHttpSendRequest(
            rawReq, WINHTTP_NO_ADDITIONAL_HEADERS, 0,
            WINHTTP_NO_REQUEST_DATA, 0, 0, 0);
        const BOOL received = sent && WinHttpReceiveResponse(rawReq, nullptr);
        const ULONGLONG tFirstByte = GetTickCount64();

        if (!received) {
            closeHttpHandle(tracked);
            WinHttpCloseHandle(connect);
            errorOut = L"测速节点无响应。";
            break;
        }

        DWORD status = 0;
        DWORD statusSize = sizeof(status);
        WinHttpQueryHeaders(
            rawReq, WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER,
            WINHTTP_HEADER_NAME_BY_INDEX, &status, &statusSize, WINHTTP_NO_HEADER_INDEX);

        if (status == 301 || status == 302 || status == 303 || status == 307 || status == 308) {
            const wstring location = queryHeaderString(rawReq, WINHTTP_QUERY_LOCATION);
            closeHttpHandle(tracked);
            WinHttpCloseHandle(connect);
            if (location.empty() || hop == maxRedirectHops) {
                errorOut = L"测速重定向失败。";
                break;
            }
            currentUrl = resolveRedirectUrl(parsed, location);
            continue;
        }

        if (status < 200 || status >= 300) {
            closeHttpHandle(tracked);
            WinHttpCloseHandle(connect);
            errorOut = L"测速节点返回状态码 " + std::to_wstring(status) + L"。";
            break;
        }

        uint64_t totalBytes = 0;
        std::vector<char> buf(32768);
        bool readOk = true;
        for (;;) {
            if (shuttingDown.load()) {
                readOk = false;
                errorOut = L"测速已中止。";
                break;
            }
            DWORD avail = 0;
            if (!WinHttpQueryDataAvailable(rawReq, &avail)) {
                readOk = false;
                errorOut = L"测速下载中断。";
                break;
            }
            if (avail == 0) break;
            const DWORD toRead = std::min<DWORD>(avail, static_cast<DWORD>(buf.size()));
            DWORD got = 0;
            if (!WinHttpReadData(rawReq, buf.data(), toRead, &got)) {
                readOk = false;
                errorOut = L"测速读取失败。";
                break;
            }
            if (got == 0) break;
            totalBytes += got;
            if (totalBytes >= maxSpeedtestBytes) break;
        }

        const ULONGLONG tEnd = GetTickCount64();
        closeHttpHandle(tracked);
        WinHttpCloseHandle(connect);

        if (readOk && totalBytes > 0) {
            bytesOut = totalBytes;
            latencyMsOut = std::max<ULONGLONG>(1ULL, tFirstByte - tStart);
            elapsedMsOut = std::max<ULONGLONG>(1ULL, tEnd - tStart);
            finalUrlOut = currentUrl;
            ok = true;
        } else if (readOk) {
            errorOut = L"测速节点未返回数据。";
        }
        break;
    }

    return ok;
}

void handleSpeedtest(const wstring& reqId) {
    static constexpr wchar_t primaryUrl[] = L"https://speed.cloudflare.com/__down?bytes=524288";
    static constexpr wchar_t fallbackUrl[] = L"https://raw.githubusercontent.com/Hukerr/macdeck/main/README.md";

    uint64_t bytes = 0;
    ULONGLONG elapsedMs = 0;
    ULONGLONG latencyMs = 0;
    wstring finalUrl;
    wstring error;

    bool ok = runSpeedtestUrl(primaryUrl, bytes, elapsedMs, latencyMs, finalUrl, error);
    if (!ok && !shuttingDown.load()) {
        wstring fallbackErr;
        ok = runSpeedtestUrl(fallbackUrl, bytes, elapsedMs, latencyMs, finalUrl, fallbackErr);
        if (!ok && !fallbackErr.empty()) error = fallbackErr;
    }

    if (!ok) {
        enqueueError(reqId, error.empty() ? L"网络测速失败。" : error);
        return;
    }

    const double mbps = (static_cast<double>(bytes) * 8.0) / (static_cast<double>(elapsedMs) * 1000.0);
    wstring json = L"{";
    json += L"\"url\":\"" + jsonEscape(finalUrl) + L"\"";
    json += L",\"bytes\":" + std::to_wstring(bytes);
    json += L",\"ms\":" + std::to_wstring(elapsedMs);
    json += L",\"mbps\":" + formatFixed2(mbps);
    json += L",\"latencyMs\":" + std::to_wstring(latencyMs);
    json += L"}";
    enqueueOk(reqId, json);
}

// ---- Op 6: ai (Phase 2 Ready) ----

namespace jsonmini {
void appendUtf8Cp(string& out, uint32_t cp) {
    if (cp <= 0x7F) {
        out.push_back(static_cast<char>(cp));
    } else if (cp <= 0x7FF) {
        out.push_back(static_cast<char>(0xC0 | (cp >> 6)));
        out.push_back(static_cast<char>(0x80 | (cp & 0x3F)));
    } else if (cp <= 0xFFFF) {
        out.push_back(static_cast<char>(0xE0 | (cp >> 12)));
        out.push_back(static_cast<char>(0x80 | ((cp >> 6) & 0x3F)));
        out.push_back(static_cast<char>(0x80 | (cp & 0x3F)));
    } else if (cp <= 0x10FFFF) {
        out.push_back(static_cast<char>(0xF0 | (cp >> 18)));
        out.push_back(static_cast<char>(0x80 | ((cp >> 12) & 0x3F)));
        out.push_back(static_cast<char>(0x80 | ((cp >> 6) & 0x3F)));
        out.push_back(static_cast<char>(0x80 | (cp & 0x3F)));
    }
}

bool parseHex4(const string& src, size_t pos, uint32_t& val) {
    if (pos + 4 > src.size()) return false;
    val = 0;
    for (size_t i = 0; i < 4; ++i) {
        const char c = src[pos + i];
        val <<= 4;
        if (c >= '0' && c <= '9') val |= static_cast<uint32_t>(c - '0');
        else if (c >= 'a' && c <= 'f') val |= static_cast<uint32_t>(c - 'a' + 10);
        else if (c >= 'A' && c <= 'F') val |= static_cast<uint32_t>(c - 'A' + 10);
        else return false;
    }
    return true;
}

void skipWs(const string& src, size_t& pos) {
    while (pos < src.size() && (src[pos] == ' ' || src[pos] == '\t' || src[pos] == '\r' || src[pos] == '\n')) {
        ++pos;
    }
}

bool readString(const string& src, size_t& pos, string& out) {
    if (pos >= src.size() || src[pos] != '"') return false;
    ++pos;
    out.clear();
    while (pos < src.size()) {
        const char c = src[pos++];
        if (c == '"') return true;
        if (c == '\\') {
            if (pos >= src.size()) return false;
            const char esc = src[pos++];
            switch (esc) {
                case '"': out.push_back('"'); break;
                case '\\': out.push_back('\\'); break;
                case '/': out.push_back('/'); break;
                case 'b': out.push_back('\b'); break;
                case 'f': out.push_back('\f'); break;
                case 'n': out.push_back('\n'); break;
                case 'r': out.push_back('\r'); break;
                case 't': out.push_back('\t'); break;
                case 'u': {
                    uint32_t cp = 0;
                    if (!parseHex4(src, pos, cp)) return false;
                    pos += 4;
                    if (cp >= 0xD800 && cp <= 0xDBFF && pos + 6 <= src.size() &&
                        src[pos] == '\\' && src[pos + 1] == 'u') {
                        uint32_t low = 0;
                        if (parseHex4(src, pos + 2, low) && low >= 0xDC00 && low <= 0xDFFF) {
                            pos += 6;
                            cp = 0x10000 + (((cp - 0xD800) << 10) | (low - 0xDC00));
                        }
                    }
                    appendUtf8Cp(out, cp);
                    break;
                }
                default: out.push_back(esc); break;
            }
        } else {
            out.push_back(c);
        }
    }
    return false;
}

bool skipValue(const string& src, size_t& pos, string* rawSlice = nullptr) {
    skipWs(src, pos);
    if (pos >= src.size()) return false;
    const size_t start = pos;
    const char c = src[pos];
    if (c == '"') {
        string dummy;
        if (!readString(src, pos, dummy)) return false;
        if (rawSlice) *rawSlice = src.substr(start, pos - start);
        return true;
    }
    if (c == '{' || c == '[') {
        const char open = c;
        const char close = (c == '{') ? '}' : ']';
        int depth = 0;
        while (pos < src.size()) {
            const char ch = src[pos];
            if (ch == '"') {
                string dummy;
                if (!readString(src, pos, dummy)) return false;
                continue;
            }
            if (ch == open) ++depth;
            else if (ch == close && --depth == 0) {
                ++pos;
                if (rawSlice) *rawSlice = src.substr(start, pos - start);
                return true;
            }
            ++pos;
        }
        return false;
    }
    while (pos < src.size() && src[pos] != ',' && src[pos] != '}' && src[pos] != ']' &&
           src[pos] != ' ' && src[pos] != '\r' && src[pos] != '\n' && src[pos] != '\t') {
        ++pos;
    }
    if (pos == start) return false;
    if (rawSlice) *rawSlice = src.substr(start, pos - start);
    return true;
}
} // namespace jsonmini

struct AiPayload {
    wstring url;
    wstring apiKey;
    string body;
    bool allowLocalOllama = false;
};

bool parseAiPayload(const string& json, AiPayload& out) {
    size_t pos = 0;
    jsonmini::skipWs(json, pos);
    if (pos >= json.size() || json[pos] != '{') return false;
    ++pos;
    while (pos < json.size()) {
        jsonmini::skipWs(json, pos);
        if (pos < json.size() && json[pos] == '}') { ++pos; return !out.url.empty(); }
        string key;
        if (!jsonmini::readString(json, pos, key)) return false;
        jsonmini::skipWs(json, pos);
        if (pos >= json.size() || json[pos] != ':') return false;
        ++pos;
        jsonmini::skipWs(json, pos);
        if (pos >= json.size()) return false;

        if (key == "url" && json[pos] == '"') {
            string v;
            if (!jsonmini::readString(json, pos, v)) return false;
            out.url = trimWide(utf8ToWide(v));
        } else if (key == "apiKey" && json[pos] == '"') {
            string v;
            if (!jsonmini::readString(json, pos, v)) return false;
            out.apiKey = trimWide(utf8ToWide(v));
        } else if (key == "body") {
            if (json[pos] == '"') {
                if (!jsonmini::readString(json, pos, out.body)) return false;
            } else {
                if (!jsonmini::skipValue(json, pos, &out.body)) return false;
            }
        } else if (key == "allowLocalOllama") {
            string raw;
            if (!jsonmini::skipValue(json, pos, &raw)) return false;
            out.allowLocalOllama = (raw == "true");
        } else {
            if (!jsonmini::skipValue(json, pos)) return false;
        }
        jsonmini::skipWs(json, pos);
        if (pos < json.size() && json[pos] == ',') ++pos;
    }
    return false;
}

void handleAi(const wstring& reqId, const wstring& payload) {
    AiPayload req;
    if (!parseAiPayload(wideToUtf8(payload), req)) {
        enqueueError(reqId, L"AI 请求参数格式无效。");
        return;
    }

    // Never allow CR/LF header injection in apiKey
    if (req.apiKey.find_first_of(L"\r\n") != wstring::npos) {
        if (!req.apiKey.empty()) SecureZeroMemory(req.apiKey.data(), req.apiKey.size() * sizeof(wchar_t));
        enqueueError(reqId, L"API 密钥包含非法字符。");
        return;
    }

    CrackedUrl parsed;
    wstring error;
    if (!crackHttpUrl(req.url, parsed, error)) {
        if (!req.apiKey.empty()) SecureZeroMemory(req.apiKey.data(), req.apiKey.size() * sizeof(wchar_t));
        enqueueError(reqId, error);
        return;
    }

    const bool localOllamaOk = req.allowLocalOllama && isStrictLocalhost(parsed.host);
    if (!localOllamaOk) {
        if (!parsed.isHttps) {
            if (!req.apiKey.empty()) SecureZeroMemory(req.apiKey.data(), req.apiKey.size() * sizeof(wchar_t));
            enqueueError(reqId, L"安全限制：外部 AI 接口必须使用 https:// 协议。");
            return;
        }
        wstring resolvedIp;
        if (!isPublicHostEx(parsed.host, resolvedIp, nullptr, error, false)) {
            if (!req.apiKey.empty()) SecureZeroMemory(req.apiKey.data(), req.apiKey.size() * sizeof(wchar_t));
            enqueueError(reqId, error);
            return;
        }
    }

    if (req.body.size() > maxAiBytes) {
        if (!req.apiKey.empty()) SecureZeroMemory(req.apiKey.data(), req.apiKey.size() * sizeof(wchar_t));
        enqueueError(reqId, L"AI 请求体超出 256 KB 限制。");
        return;
    }

    HINTERNET session = getSharedWinHttpSession();
    if (!session) {
        if (!req.apiKey.empty()) SecureZeroMemory(req.apiKey.data(), req.apiKey.size() * sizeof(wchar_t));
        enqueueError(reqId, L"无法初始化系统 WinHTTP 会话。");
        return;
    }

    HINTERNET connect = WinHttpConnect(session, parsed.host.c_str(), parsed.port, 0);
    if (!connect) {
        if (!req.apiKey.empty()) SecureZeroMemory(req.apiKey.data(), req.apiKey.size() * sizeof(wchar_t));
        enqueueError(reqId, L"无法连接 AI 接口服务器。");
        return;
    }

    const DWORD reqFlags = parsed.isHttps ? WINHTTP_FLAG_SECURE : 0;
    HINTERNET rawReq = WinHttpOpenRequest(
        connect, L"POST", parsed.path.c_str(), nullptr,
        WINHTTP_NO_REFERER, WINHTTP_DEFAULT_ACCEPT_TYPES, reqFlags);
    if (!rawReq) {
        WinHttpCloseHandle(connect);
        if (!req.apiKey.empty()) SecureZeroMemory(req.apiKey.data(), req.apiKey.size() * sizeof(wchar_t));
        enqueueError(reqId, L"无法创建 AI 接口请求。");
        return;
    }

    auto tracked = registerHttpHandle(rawReq);
    if (!tracked) {
        WinHttpCloseHandle(connect);
        if (!req.apiKey.empty()) SecureZeroMemory(req.apiKey.data(), req.apiKey.size() * sizeof(wchar_t));
        enqueueError(reqId, L"请求已中止。");
        return;
    }

    // Never follow redirects on AI POST requests (prevents Bearer token leakage)
    WinHttpSetTimeouts(rawReq, 15000, 15000, 15000, 45000);
    DWORD redirectPolicy = WINHTTP_OPTION_REDIRECT_POLICY_NEVER;
    WinHttpSetOption(rawReq, WINHTTP_OPTION_REDIRECT_POLICY, &redirectPolicy, sizeof(redirectPolicy));
    DWORD decomp = WINHTTP_DECOMPRESSION_FLAG_ALL;
    WinHttpSetOption(rawReq, WINHTTP_OPTION_DECOMPRESSION, &decomp, sizeof(decomp));

    wstring headers = L"Content-Type: application/json\r\n";
    if (!req.apiKey.empty()) {
        headers += L"Authorization: Bearer " + req.apiKey + L"\r\n";
        SecureZeroMemory(req.apiKey.data(), req.apiKey.size() * sizeof(wchar_t));
        req.apiKey.clear();
    }

    const ULONGLONG tStart = GetTickCount64();
    const DWORD bodyLen = static_cast<DWORD>(req.body.size());
    const BOOL sent = WinHttpSendRequest(
        rawReq, headers.c_str(), static_cast<DWORD>(headers.size()),
        bodyLen > 0 ? const_cast<char*>(req.body.data()) : WINHTTP_NO_REQUEST_DATA,
        bodyLen, bodyLen, 0);
    if (!headers.empty()) SecureZeroMemory(headers.data(), headers.size() * sizeof(wchar_t));
    headers.clear();

    const BOOL received = sent && WinHttpReceiveResponse(rawReq, nullptr);
    if (!received) {
        const DWORD errCode = GetLastError();
        closeHttpHandle(tracked);
        WinHttpCloseHandle(connect);
        enqueueError(reqId, shuttingDown.load()
            ? L"请求已中止。"
            : (L"AI 接口无响应（WinHTTP 错误 " + std::to_wstring(errCode) + L"）。"));
        return;
    }

    DWORD status = 0;
    DWORD statusSize = sizeof(status);
    WinHttpQueryHeaders(
        rawReq, WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER,
        WINHTTP_HEADER_NAME_BY_INDEX, &status, &statusSize, WINHTTP_NO_HEADER_INDEX);
    const wstring statusText = queryHeaderString(rawReq, WINHTTP_QUERY_STATUS_TEXT);
    const wstring contentType = queryHeaderString(rawReq, WINHTTP_QUERY_CONTENT_TYPE);

    string respBody;
    bool truncated = false;
    bool readOk = true;
    std::vector<char> chunk(16384);
    for (;;) {
        if (shuttingDown.load()) {
            readOk = false;
            error = L"请求已中止。";
            break;
        }
        DWORD avail = 0;
        if (!WinHttpQueryDataAvailable(rawReq, &avail)) {
            readOk = false;
            error = L"读取 AI 响应时连接中断。";
            break;
        }
        if (avail == 0) break;
        const DWORD toRead = std::min<DWORD>(avail, static_cast<DWORD>(chunk.size()));
        DWORD got = 0;
        if (!WinHttpReadData(rawReq, chunk.data(), toRead, &got)) {
            readOk = false;
            error = L"读取 AI 响应数据失败。";
            break;
        }
        if (got == 0) break;
        if (respBody.size() + got > maxAiBytes) {
            const size_t remain = maxAiBytes - respBody.size();
            if (remain > 0) respBody.append(chunk.data(), remain);
            trimIncompleteUtf8Tail(respBody);
            truncated = true;
            break;
        }
        respBody.append(chunk.data(), got);
    }

    closeHttpHandle(tracked);
    WinHttpCloseHandle(connect);

    if (!readOk) {
        enqueueError(reqId, error.empty() ? L"读取 AI 响应失败。" : error);
        return;
    }

    const ULONGLONG elapsedMs = GetTickCount64() - tStart;
    wstring json = L"{";
    json += L"\"status\":" + std::to_wstring(status);
    json += L",\"statusText\":\"" + jsonEscape(statusText) + L"\"";
    json += L",\"contentType\":\"" + jsonEscape(contentType) + L"\"";
    json += L",\"body\":\"" + jsonEscape(utf8ToWide(respBody)) + L"\"";
    json += L",\"truncated\":" + wstring(truncated ? L"true" : L"false");
    json += L",\"bytes\":" + std::to_wstring(respBody.size());
    json += L",\"ms\":" + std::to_wstring(elapsedMs);
    json += L"}";
    enqueueOk(reqId, json);
}

// ---- Dispatch & lifecycle ----

void reapFinishedWorkers() {
    std::vector<std::thread> finished;
    {
        std::lock_guard<std::mutex> lock(workersMutex);
        auto it = workers.begin();
        while (it != workers.end()) {
            if (it->done && it->done->load()) {
                finished.push_back(std::move(it->thread));
                it = workers.erase(it);
            } else {
                ++it;
            }
        }
    }
    for (auto& t : finished) {
        if (t.joinable()) t.join();
    }
}

bool validReqId(const wstring& id) {
    if (id.empty() || id.size() > 64) return false;
    for (wchar_t ch : id) {
        const bool ok = (ch >= L'a' && ch <= L'z') || (ch >= L'A' && ch <= L'Z') ||
                        (ch >= L'0' && ch <= L'9') || ch == L'_' || ch == L'-';
        if (!ok) return false;
    }
    return true;
}

void receive(const wstring& msg) {
    if (shuttingDown.load()) return;
    if (msg.rfind(L"live|", 0) != 0) return;

    const size_t p1 = msg.find(L'|', 5);
    if (p1 == wstring::npos) return;
    const wstring reqId = msg.substr(5, p1 - 5);
    if (!validReqId(reqId)) return;

    const size_t p2 = msg.find(L'|', p1 + 1);
    const wstring op = (p2 == wstring::npos) ? msg.substr(p1 + 1) : msg.substr(p1 + 1, p2 - p1 - 1);
    const wstring payload = (p2 == wstring::npos) ? wstring() : msg.substr(p2 + 1);

    if (op != L"fetch" && op != L"ping" && op != L"dns" &&
        op != L"whois" && op != L"speedtest" && op != L"ai") {
        enqueueError(reqId, L"不支持的联网操作：" + op);
        return;
    }

    reapFinishedWorkers();

    if (activeWorkers.load() >= maxConcurrent) {
        enqueueError(reqId, L"当前并发联网请求过多，请稍后重试。");
        return;
    }

    activeWorkers.fetch_add(1);
    auto doneFlag = std::make_shared<std::atomic<bool>>(false);
    try {
        std::thread t([reqId, op, payload, doneFlag]() {
            struct Guard {
                std::shared_ptr<std::atomic<bool>> flag;
                ~Guard() {
                    activeWorkers.fetch_sub(1);
                    flag->store(true);
                }
            } guard{doneFlag};

            if (shuttingDown.load()) return;
            if (op == L"fetch") handleFetch(reqId, payload);
            else if (op == L"ping") handlePing(reqId, payload);
            else if (op == L"dns") handleDns(reqId, payload);
            else if (op == L"whois") handleWhois(reqId, payload);
            else if (op == L"speedtest") handleSpeedtest(reqId);
            else if (op == L"ai") handleAi(reqId, payload);
        });
        std::lock_guard<std::mutex> lock(workersMutex);
        workers.push_back(WorkerEntry{doneFlag, std::move(t)});
    } catch (...) {
        activeWorkers.fetch_sub(1);
        enqueueError(reqId, L"无法启动网络工作线程。");
    }
}

void shutdown() {
    shuttingDown.store(true);
    {
        std::lock_guard<std::mutex> lock(eventMutex);
        if (stopEvent) SetEvent(stopEvent);
    }
    abortAllActiveHandles();

    std::vector<WorkerEntry> toJoin;
    {
        std::lock_guard<std::mutex> lock(workersMutex);
        toJoin.swap(workers);
    }
    for (auto& entry : toJoin) {
        if (entry.thread.joinable()) entry.thread.join();
    }

    closeSharedWinHttpSession();

    {
        std::lock_guard<std::mutex> lock(eventMutex);
        if (stopEvent) {
            CloseHandle(stopEvent);
            stopEvent = nullptr;
        }
    }
    {
        std::lock_guard<std::mutex> lock(queueMutex);
        outbound.clear();
    }
    {
        std::lock_guard<std::mutex> lock(wsaMutex);
        if (wsaStarted) {
            WSACleanup();
            wsaStarted = false;
        }
    }
}
} // namespace livebridge
