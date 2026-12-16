#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <winsock2.h>
#include <ws2tcpip.h>
#include <windows.h>
#include <iphlpapi.h>
#include <icmpapi.h>
#include <windns.h>
#include <shlobj.h>
#include <shlwapi.h>
#include <shellapi.h>
#include <wincrypt.h>
#include <winhttp.h>
#include <wrl.h>
#include <string>
#include <vector>
#include <algorithm>
#include <array>
#include <atomic>
#include <cstdint>
#include <deque>
#include <filesystem>
#include <fstream>
#include <map>
#include <memory>
#include <mutex>
#include <sstream>
#include <string_view>
#include <thread>
#include <unordered_map>
#include <WebView2.h>

using Microsoft::WRL::Callback;
using Microsoft::WRL::ComPtr;

namespace {
constexpr wchar_t windowClass[] = L"MacPracticeRoomWin32";
constexpr wchar_t title[] = L"MacDeck";
constexpr wchar_t origin[] = L"https://mac-practice.invalid";
constexpr std::wstring_view originView = origin;
constexpr wchar_t originFilter[] = L"https://mac-practice.invalid/*";
HWND window;
ComPtr<ICoreWebView2Controller> controller;
ComPtr<ICoreWebView2> view;
ComPtr<ICoreWebView2Environment> environment;
WINDOWPLACEMENT previous{sizeof(WINDOWPLACEMENT)};
bool fullscreen = false;
bool closing = false;
bool windowMinimized = false;
bool hasLastBounds = false;
RECT lastBounds{};
int lastScaleRequest = -1;
UINT lastScaleDpi = 0;

struct Asset {
    const wchar_t* path;
    int id;
    const wchar_t* mime;
};
constexpr Asset assets[] = {
#include "assets.inc"
};

const std::unordered_map<std::wstring_view, const Asset*>& assetTable() {
    static const auto table = [] {
        std::unordered_map<std::wstring_view, const Asset*> map;
        map.reserve(std::size(assets) * 2);
        for (const auto& asset : assets) {
            map.emplace(std::wstring_view(asset.path), &asset);
        }
        return map;
    }();
    return table;
}

void reportFailure(HRESULT hr) {
    wchar_t message[260];
    swprintf_s(message, L"无法加载练习桌面（0x%08X）。请检查 Microsoft Edge WebView2 运行时是否可用。", static_cast<unsigned>(hr));
    MessageBoxW(window, message, title, MB_OK | MB_ICONERROR);
    PostMessageW(window, WM_CLOSE, 0, 0);
}

int requestedDesktopScale = 100;
int appliedDesktopScale = 100;

void updateDesktopScale(const RECT& bounds) {
    if (bounds.right <= 0 || bounds.bottom <= 0) return;
    const auto dpi = GetDpiForWindow(window);
    const int widthLimit = MulDiv(bounds.right, 9600, dpi * 800);
    const int heightLimit = MulDiv(bounds.bottom, 9600, dpi * 490);
    const int limit = std::min(widthLimit, heightLimit);
    // The lessons and system sheets need room for both the desktop and the coach.
    const int scale = std::min(requestedDesktopScale, std::max(80, limit));
    if (scale == appliedDesktopScale) return;
    if (SUCCEEDED(controller->put_ZoomFactor(scale / 100.0))) {
        appliedDesktopScale = scale;
    }
}

void resizeView() {
    if (!controller || windowMinimized || IsIconic(window)) return;
    RECT bounds{};
    GetClientRect(window, &bounds);
    if (bounds.right <= bounds.left || bounds.bottom <= bounds.top) return;
    const auto dpi = GetDpiForWindow(window);
    const bool boundsChanged = !hasLastBounds || !EqualRect(&bounds, &lastBounds);
    if (boundsChanged) {
        controller->put_Bounds(bounds);
        lastBounds = bounds;
        hasLastBounds = true;
    }
    if (boundsChanged || requestedDesktopScale != lastScaleRequest || dpi != lastScaleDpi) {
        lastScaleRequest = requestedDesktopScale;
        lastScaleDpi = dpi;
        updateDesktopScale(bounds);
    }
}

void toggleFullscreen() {
    if (fullscreen) {
        SetWindowLongPtrW(window, GWL_STYLE, WS_OVERLAPPEDWINDOW | WS_VISIBLE);
        SetWindowPlacement(window, &previous);
        SetWindowPos(window, nullptr, 0, 0, 0, 0,
                     SWP_FRAMECHANGED | SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER);
    } else {
        GetWindowPlacement(window, &previous);
        MONITORINFO info{sizeof(MONITORINFO)};
        GetMonitorInfoW(MonitorFromWindow(window, MONITOR_DEFAULTTONEAREST), &info);
        const RECT& r = info.rcMonitor;
        SetWindowLongPtrW(window, GWL_STYLE, WS_POPUP | WS_VISIBLE);
        SetWindowPos(window, HWND_TOP, r.left, r.top, r.right-r.left, r.bottom-r.top, SWP_FRAMECHANGED);
    }
    fullscreen = !fullscreen;
}

// Serve a fixed table of embedded assets. There is no local web server or file system bridge.
HRESULT serve(ICoreWebView2*, ICoreWebView2WebResourceRequestedEventArgs* args) {
    ComPtr<ICoreWebView2WebResourceRequest> request;
    LPWSTR raw = nullptr;
    if (FAILED(args->get_Request(&request)) || FAILED(request->get_Uri(&raw)) || !raw) return E_FAIL;
    struct CoTaskMemGuard {
        LPWSTR ptr;
        ~CoTaskMemGuard() { CoTaskMemFree(ptr); }
    } rawGuard{raw};

    std::wstring_view uri(raw);
    const auto separator = uri.find_first_of(L"?#");
    if (separator != std::wstring_view::npos) uri = uri.substr(0, separator);
    if (uri.rfind(L"blob:", 0) == 0 || uri.rfind(L"data:", 0) == 0) return S_OK;

    ComPtr<IStream> stream;
    const Asset* matched = nullptr;
    if (uri.size() > originView.size() && uri.compare(0, originView.size(), originView) == 0) {
        const auto path = uri.substr(originView.size());
        const auto& table = assetTable();
        if (const auto it = table.find(path); it != table.end()) {
            matched = it->second;
        }
    }

    if (matched) {
        if (const auto res = FindResourceW(nullptr, MAKEINTRESOURCEW(matched->id), RT_RCDATA)) {
            if (const auto loaded = LoadResource(nullptr, res)) {
                if (const auto ptr = static_cast<const BYTE*>(LockResource(loaded))) {
                    stream.Attach(SHCreateMemStream(ptr, SizeofResource(nullptr, res)));
                }
            }
        }
    }

    std::wstring headers;
    if (stream && matched) {
        headers = L"Cache-Control: public, max-age=31536000, immutable\r\nContent-Type: ";
        headers += matched->mime;
    } else {
        headers = L"Cache-Control: no-store\r\nContent-Type: text/plain";
    }
    ComPtr<ICoreWebView2WebResourceResponse> response;
    const auto hr = environment->CreateWebResourceResponse(stream.Get(), stream ? 200 : 404,
        stream ? L"OK" : L"Not Found", headers.c_str(), &response);
    return FAILED(hr) ? hr : args->put_Response(response.Get());
}

std::wstring encodeImage(IStream* stream) {
    STATSTG stat{};
    if (FAILED(stream->Stat(&stat, STATFLAG_NONAME)) || stat.cbSize.HighPart || !stat.cbSize.LowPart) return {};
    const auto bytes = stat.cbSize.LowPart;
    std::vector<BYTE> image(bytes);
    ULONG read = 0;
    if (FAILED(stream->Seek({}, STREAM_SEEK_SET, nullptr)) ||
        FAILED(stream->Read(image.data(), bytes, &read)) || read != bytes) return {};
    DWORD count = 0;
    constexpr DWORD flags = CRYPT_STRING_BASE64 | CRYPT_STRING_NOCRLF;
    if (!CryptBinaryToStringW(image.data(), bytes, flags, nullptr, &count)) return {};
    std::wstring result(count, L'\0');
    if (!CryptBinaryToStringW(image.data(), bytes, flags, result.data(), &count)) return {};
    result.resize(count);
    return L"data:image/jpeg;base64," + result;
}

void capture() {
    ComPtr<IStream> stream;
    if (FAILED(CreateStreamOnHGlobal(nullptr, TRUE, &stream))) {
        view->ExecuteScript(L"finishCapture('')", nullptr);
        return;
    }
    // CapturePreview only sees the simulated desktop, even when the user selects a region.
    const auto hr = view->CapturePreview(COREWEBVIEW2_CAPTURE_PREVIEW_IMAGE_FORMAT_JPEG, stream.Get(),
        Callback<ICoreWebView2CapturePreviewCompletedHandler>([stream](HRESULT status) -> HRESULT {
            if (!view) return S_OK;
            auto image = SUCCEEDED(status) ? encodeImage(stream.Get()) : std::wstring();
            const auto script = L"finishCapture('" + image + L"')";
            return view->ExecuteScript(script.c_str(), nullptr);
        }).Get());
    if (FAILED(hr)) view->ExecuteScript(L"finishCapture('')", nullptr);
}

#include "browser.h"
#include "updater.h"
#include "live-bridge.h"
#include "telemetry.h"

HRESULT onMessage(ICoreWebView2* sender, ICoreWebView2WebMessageReceivedEventArgs* args) {
    LPWSTR source = nullptr;
    if (sender != view.Get() || FAILED(args->get_Source(&source))) return S_OK;
    if (browser::takeString(source) != std::wstring(origin)+L"/index.html") return S_OK;
    LPWSTR raw = nullptr;
    if (FAILED(args->TryGetWebMessageAsString(&raw))) return S_OK;
    const std::wstring message(raw);
    CoTaskMemFree(raw);
    if (!closing && message.rfind(L"web|",0) == 0) browser::receive(message);
    if (!closing && message.rfind(L"update|",0) == 0) updater::receive(message);
    if (!closing && message.rfind(L"live|", 0) == 0) livebridge::receive(message);
    if (!closing && (message.rfind(L"telemetry|", 0) == 0 || message.rfind(L"clip|", 0) == 0)) telemetry::receive(message);
    if (!closing && message.rfind(L"desktopScale|", 0) == 0) {
        const auto value = message.substr(13);
        for (int scale : {80, 90, 100, 110, 125}) {
            if (value == std::to_wstring(scale)) {
                requestedDesktopScale = scale;
                resizeView();
                break;
            }
        }
    }
    if (message == L"fullscreen") toggleFullscreen();
    if (message == L"exit") PostMessageW(window, WM_CLOSE, 0, 0);
    if (message == L"flushed" && closing) PostMessageW(window, WM_APP + 1, 0, 0);
    if (message == L"saveFailed" && closing) PostMessageW(window, WM_APP + 2, 0, 0);
    if (message == L"capture") capture();
    return S_OK;
}

HRESULT viewReady(HRESULT hr, ICoreWebView2Controller* created) {
    if (FAILED(hr) || !created) {reportFailure(hr); return S_OK;}
    controller = created;
    hr = controller->get_CoreWebView2(&view);
    if (FAILED(hr)) {reportFailure(hr); return S_OK;}
    ComPtr<ICoreWebView2Controller4> dragController;
    if (SUCCEEDED(controller.As(&dragController))) dragController->put_AllowExternalDrop(TRUE);
    ComPtr<ICoreWebView2Settings> settings;
    if (SUCCEEDED(view->get_Settings(&settings))) {
        settings->put_AreDefaultContextMenusEnabled(FALSE);
        settings->put_AreDevToolsEnabled(FALSE);
        settings->put_IsStatusBarEnabled(FALSE);
        settings->put_IsZoomControlEnabled(FALSE);
        ComPtr<ICoreWebView2Settings3> keys;
        if (SUCCEEDED(settings.As(&keys))) keys->put_AreBrowserAcceleratorKeysEnabled(FALSE);
        ComPtr<ICoreWebView2Settings4> forms;
        if (SUCCEEDED(settings.As(&forms))) {
            forms->put_IsPasswordAutosaveEnabled(FALSE);
            forms->put_IsGeneralAutofillEnabled(FALSE);
        }
        ComPtr<ICoreWebView2Settings6> swipe;
        if (SUCCEEDED(settings.As(&swipe))) swipe->put_IsSwipeNavigationEnabled(FALSE);
    }
    (void)assetTable();
    EventRegistrationToken token{};
    hr = view->AddWebResourceRequestedFilter(originFilter, COREWEBVIEW2_WEB_RESOURCE_CONTEXT_ALL);
    if (SUCCEEDED(hr)) hr = view->add_WebResourceRequested(
        Callback<ICoreWebView2WebResourceRequestedEventHandler>(serve).Get(), &token);
    if (SUCCEEDED(hr)) hr = view->add_WebMessageReceived(
        Callback<ICoreWebView2WebMessageReceivedEventHandler>(onMessage).Get(), &token);
    if (SUCCEEDED(hr)) hr = view->add_NavigationStarting(
        Callback<ICoreWebView2NavigationStartingEventHandler>(
            [](ICoreWebView2*, ICoreWebView2NavigationStartingEventArgs* event) -> HRESULT {
                LPWSTR uri = nullptr;
                event->get_Uri(&uri);
                if (browser::takeString(uri) != std::wstring(origin)+L"/index.html") event->put_Cancel(TRUE);
                return S_OK;
            }).Get(), &token);
    if (windowMinimized || IsIconic(window)) {
        windowMinimized = true;
        controller->put_IsVisible(FALSE);
        ComPtr<ICoreWebView2_19> memory;
        if (SUCCEEDED(view.As(&memory))) {
            memory->put_MemoryUsageTargetLevel(COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW);
        }
    } else {
        resizeView();
        controller->put_IsVisible(TRUE);
        controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
    }
    if (SUCCEEDED(hr)) hr = view->Navigate((std::wstring(origin) + L"/index.html").c_str());
    if (FAILED(hr)) reportFailure(hr);
    return S_OK;
}

HRESULT environmentReady(HRESULT hr, ICoreWebView2Environment* created) {
    if (FAILED(hr) || !created) {reportFailure(hr); return S_OK;}
    environment = created;
    hr = environment->CreateCoreWebView2Controller(window,
        Callback<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler>(viewReady).Get());
    if (FAILED(hr)) reportFailure(hr);
    return S_OK;
}

LRESULT CALLBACK onWindow(HWND hwnd, UINT msg, WPARAM wParam, LPARAM lParam) {
    switch (msg) {
        case browser::dispatchKey:
            browser::forwardKey();
            return 0;
        case updater::dispatchMsg:
            updater::flushMessages();
            return 0;
        case livebridge::dispatchMsg:
            livebridge::flushMessages();
            return 0;
        case telemetry::dispatchMsg:
            telemetry::flushMessages();
            return 0;
        case WM_CLIPBOARDUPDATE:
            telemetry::onClipboardUpdate();
            return 0;
        case WM_SIZE:
            if (wParam == SIZE_MINIMIZED) {
                if (!windowMinimized) {
                    windowMinimized = true;
                    telemetry::setWindowMinimized(true);
                    browser::suspendAll(true);
                    if (controller) controller->put_IsVisible(FALSE);
                    if (view) {
                        ComPtr<ICoreWebView2_19> memory;
                        if (SUCCEEDED(view.As(&memory))) {
                            memory->put_MemoryUsageTargetLevel(COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW);
                        }
                        if (!closing) {
                            ComPtr<ICoreWebView2_3> suspendable;
                            if (SUCCEEDED(view.As(&suspendable))) {
                                suspendable->TrySuspend(
                                    Callback<ICoreWebView2TrySuspendCompletedHandler>(
                                        [](HRESULT, BOOL isSuccessful) -> HRESULT {
                                            if (isSuccessful && !windowMinimized && view) {
                                                ComPtr<ICoreWebView2_3> s;
                                                if (SUCCEEDED(view.As(&s))) s->Resume();
                                            }
                                            return S_OK;
                                        }).Get());
                            }
                        }
                    }
                }
                return 0;
            }
            if (windowMinimized && (wParam == SIZE_RESTORED || wParam == SIZE_MAXIMIZED)) {
                windowMinimized = false;
                if (view) {
                    ComPtr<ICoreWebView2_3> suspendable;
                    if (SUCCEEDED(view.As(&suspendable))) suspendable->Resume();
                    ComPtr<ICoreWebView2_19> memory;
                    if (SUCCEEDED(view.As(&memory))) {
                        memory->put_MemoryUsageTargetLevel(COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL);
                    }
                }
                if (controller) controller->put_IsVisible(TRUE);
                telemetry::setWindowMinimized(false);
                browser::suspendAll(false);
                resizeView();
                return 0;
            }
            for (auto& entry : browser::tabs) browser::position(*entry.second);
            resizeView();
            return 0;
        case WM_MOVE:
            for (auto& entry:browser::tabs) if (entry.second->controller) entry.second->controller->NotifyParentWindowPositionChanged();
            if (controller) controller->NotifyParentWindowPositionChanged();
            return 0;
        case WM_SETFOCUS:
            if (controller) controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
            return 0;
        case WM_GETMINMAXINFO: {
            auto info = reinterpret_cast<MINMAXINFO*>(lParam);
            const auto dpi = GetDpiForWindow(hwnd);
            info->ptMinTrackSize = {MulDiv(830, dpi, 96), MulDiv(565, dpi, 96)};
            return 0;
        }
        case WM_DPICHANGED: {
            const auto r = reinterpret_cast<RECT*>(lParam);
            SetWindowPos(hwnd, nullptr, r->left, r->top, r->right-r->left, r->bottom-r->top,
                         SWP_NOZORDER | SWP_NOACTIVATE);
            return 0;
        }
        case WM_CLOSE:
            if (closing) return 0;
            if (view) {
                if (windowMinimized) {
                    ComPtr<ICoreWebView2_3> suspendable;
                    if (SUCCEEDED(view.As(&suspendable))) suspendable->Resume();
                    ComPtr<ICoreWebView2_19> memory;
                    if (SUCCEEDED(view.As(&memory))) {
                        memory->put_MemoryUsageTargetLevel(COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL);
                    }
                }
                closing = true;
                SetTimer(hwnd, 1, 6000, nullptr);
                if (SUCCEEDED(view->ExecuteScript(L"prepareClose()", nullptr))) return 0;
            }
            DestroyWindow(hwnd);
            return 0;
        case WM_APP + 1:
            if (!closing) return 0;
            KillTimer(hwnd, 1);
            if (updater::pendingApply) updater::launchSwapScript();
            DestroyWindow(hwnd);
            return 0;
        case WM_TIMER:
            if (wParam != 1 || !closing) break;
            [[fallthrough]];
        case WM_APP + 2:
            KillTimer(hwnd, 1);
            closing = false;
            updater::pendingApply = false;
            if (MessageBoxW(hwnd, L"练习进度尚未确认写入。仍要退出吗？", title,
                            MB_YESNO | MB_ICONWARNING | MB_DEFBUTTON2) == IDYES)
                DestroyWindow(hwnd);
            return 0;
        case WM_DESTROY:
            livebridge::shutdown();
            telemetry::shutdown();
            updater::shutdown();
            browser::shutdown();
            if (controller) controller->Close();
            view.Reset();
            controller.Reset();
            environment.Reset();
            PostQuitMessage(0);
            return 0;
    }
    return DefWindowProcW(hwnd, msg, wParam, lParam);
}
}

int WINAPI wWinMain(HINSTANCE instance, HINSTANCE, PWSTR, int) {
    SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
    if (auto other = FindWindowW(windowClass, nullptr)) {
        if (IsIconic(other)) ShowWindow(other, SW_RESTORE);
        SetForegroundWindow(other);
        return 0;
    }
    if (FAILED(OleInitialize(nullptr))) return 1;
    WNDCLASSW cls{};
    cls.lpfnWndProc = onWindow;
    cls.hInstance = instance;
    cls.lpszClassName = windowClass;
    cls.hIcon = LoadIconW(instance, MAKEINTRESOURCEW(101));
    cls.hCursor = LoadCursorW(nullptr, IDC_ARROW);
    cls.hbrBackground = GetSysColorBrush(COLOR_WINDOW);
    if (!RegisterClassW(&cls)) return 1;
    window = CreateWindowExW(0, windowClass, title, WS_OVERLAPPEDWINDOW,
        CW_USEDEFAULT, CW_USEDEFAULT, 1180, 780, nullptr, nullptr, instance, nullptr);
    if (!window) return 1;
    ShowWindow(window, SW_SHOWMAXIMIZED);
    toggleFullscreen();
    PWSTR local = nullptr;
    HRESULT hr = SHGetKnownFolderPath(FOLDERID_LocalAppData, 0, nullptr, &local);
    if (SUCCEEDED(hr)) {
        const auto dir = std::wstring(local) + L"\\MacPracticeRoom";
        CoTaskMemFree(local);
        hr = CreateCoreWebView2EnvironmentWithOptions(nullptr, dir.c_str(), nullptr,
            Callback<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler>(environmentReady).Get());
    }
    if (FAILED(hr)) reportFailure(hr);
    MSG msg{};
    while (GetMessageW(&msg, nullptr, 0, 0)>0) {
        TranslateMessage(&msg);
        DispatchMessageW(&msg);
    }
    OleUninitialize();
    return 0;
}
