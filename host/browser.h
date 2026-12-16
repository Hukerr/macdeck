#pragma once

// All child pages live in a browser profile separate from the bundled desktop.
// Page content never receives the desktop message bridge or access to embedded assets.
namespace browser {
using std::wstring;
constexpr UINT dispatchKey = WM_APP + 10;
struct Tab {
    HWND pane = nullptr;
    ComPtr<ICoreWebView2Controller> controller;
    ComPtr<ICoreWebView2> page;
    ComPtr<ICoreWebView2Find> find;
    wstring id, address, geometry, appliedGeometry;
    double zoom = 1.0;
    bool snapshotPending = false;
    bool hasAppliedState = false;
    bool lastVisible = false;
    bool hasMemoryLevel = false;
    COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL lastMemoryLevel = COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL;
    bool suspended = false;
    bool suspendPending = false;
    bool hasCompletedNavigation = false;
    int lastWidth = -1;
    int lastHeight = -1;
    UINT64 navigation = 0;
    ~Tab() {
        if (controller) controller->Close();
        if (pane && IsWindow(pane)) DestroyWindow(pane);
    }
};
std::map<wstring, std::unique_ptr<Tab>> tabs;
std::deque<std::pair<wstring,wstring>> pendingKeys;
bool hostMinimized = false;

Tab* lookup(const wstring& id) {
    const auto it = tabs.find(id);
    return it == tabs.end() ? nullptr : it->second.get();
}
wstring takeString(LPWSTR raw) {
    wstring text = raw ? raw : L"";
    CoTaskMemFree(raw);
    return text;
}
void send(const wstring& id, const wstring& type, const wstring& value = {}) {
    if (!view || closing) return;
    view->PostWebMessageAsString((L"web|" + id + L"|" + type + L"|" + value).c_str());
}
bool webAddress(const wstring& uri) {
    if (uri.size() > 8192 || uri.rfind(L"https://", 0) != 0) return false;
    const auto authority = uri.substr(8, uri.find_first_of(L"/?#", 8) - 8);
    return !authority.empty() && authority.find_first_of(L"@\\ \r\n\t") == wstring::npos &&
           authority != L"mac-practice.invalid";
}
void historyState(const wstring& id, ICoreWebView2* page) {
    BOOL back = FALSE, forward = FALSE;
    page->get_CanGoBack(&back);
    page->get_CanGoForward(&forward);
    send(id, L"history", std::to_wstring(back != FALSE) + L" " + std::to_wstring(forward != FALSE));
}
void preview(const wstring& id) {
    auto tab = lookup(id);
    if (!tab || !tab->page || tab->snapshotPending || !IsWindowVisible(tab->pane)) return;
    ComPtr<IStream> buffer;
    if (FAILED(CreateStreamOnHGlobal(nullptr, TRUE, &buffer))) return;
    tab->snapshotPending = true;
    const auto navigation = tab->navigation;
    const auto hr = tab->page->CapturePreview(COREWEBVIEW2_CAPTURE_PREVIEW_IMAGE_FORMAT_JPEG, buffer.Get(),
        Callback<ICoreWebView2CapturePreviewCompletedHandler>([id, buffer, navigation](HRESULT result) -> HRESULT {
            auto current = lookup(id);
            if (!current) return S_OK;
            current->snapshotPending = false;
            if (SUCCEEDED(result) && current->navigation == navigation) send(id, L"preview", encodeImage(buffer.Get()));
            return S_OK;
        }).Get());
    if (FAILED(hr)) tab->snapshotPending = false;
}
void setMemoryLevel(Tab& tab, COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL target) {
    if (!tab.page) return;
    if (tab.hasMemoryLevel && tab.lastMemoryLevel == target) return;
    ComPtr<ICoreWebView2_19> memory;
    if (SUCCEEDED(tab.page.As(&memory)) && SUCCEEDED(memory->put_MemoryUsageTargetLevel(target))) {
        tab.lastMemoryLevel = target;
        tab.hasMemoryLevel = true;
    }
}
void suspendTab(Tab& tab) {
    if (!tab.page || tab.suspended || tab.suspendPending) return;
    ComPtr<ICoreWebView2_3> suspendable;
    if (FAILED(tab.page.As(&suspendable))) return;
    tab.suspendPending = true;
    const wstring id = tab.id;
    const auto hr = suspendable->TrySuspend(Callback<ICoreWebView2TrySuspendCompletedHandler>(
        [id](HRESULT result, BOOL isSuccessful) -> HRESULT {
            if (auto current = lookup(id)) {
                current->suspendPending = false;
                if (SUCCEEDED(result) && isSuccessful && !current->lastVisible) {
                    current->suspended = true;
                } else if (current->lastVisible) {
                    ComPtr<ICoreWebView2_3> s;
                    if (current->page && SUCCEEDED(current->page.As(&s))) s->Resume();
                    current->suspended = false;
                }
            }
            return S_OK;
        }).Get());
    if (FAILED(hr)) tab.suspendPending = false;
}
void resumeTab(Tab& tab) {
    if (!tab.page) return;
    if (!tab.suspended && !tab.suspendPending) return;
    ComPtr<ICoreWebView2_3> suspendable;
    if (SUCCEEDED(tab.page.As(&suspendable))) {
        suspendable->Resume();
    }
    tab.suspended = false;
    tab.suspendPending = false;
}
// Physical pixels are supplied by the desktop. Cut out any menus or windows sitting above this page.
void position(Tab& tab) {
    if (!tab.controller || !tab.pane) return;
    const bool minimized = hostMinimized || IsIconic(window);
    std::wistringstream input(tab.geometry);
    int x = 0, y = 0, width = 0, height = 0, radius = 0;
    const bool shouldShow = !minimized &&
        static_cast<bool>(input >> x >> y >> width >> height >> radius) &&
        width >= 1 && height >= 1 && width <= 32768 && height <= 32768;

    if (!shouldShow) {
        setMemoryLevel(tab, COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW);
        if (!tab.hasAppliedState || tab.lastVisible) {
            tab.controller->put_IsVisible(FALSE);
            ShowWindow(tab.pane, SW_HIDE);
            tab.lastVisible = false;
            tab.hasAppliedState = true;
        }
        tab.appliedGeometry.clear();
        if (minimized || tab.hasCompletedNavigation) {
            suspendTab(tab);
        }
        return;
    }

    resumeTab(tab);
    setMemoryLevel(tab, COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL);

    if (tab.hasAppliedState && tab.lastVisible && tab.appliedGeometry == tab.geometry) {
        return;
    }

    radius = std::clamp(radius, 0, 100);
    HRGN visible = CreateRoundRectRgn(0, -radius, width + 1, height + 1, 2 * radius, 2 * radius);
    if (!visible) return;
    int l = 0, t = 0, r = 0, b = 0;
    while (input >> l >> t >> r >> b) {
        HRGN mask = CreateRectRgn(l,t,r,b);
        if (mask) {
            CombineRgn(visible,visible,mask,RGN_DIFF);
            DeleteObject(mask);
        }
    }
    if (!SetWindowRgn(tab.pane, visible, FALSE)) DeleteObject(visible);
    SetWindowPos(tab.pane, HWND_TOP, x, y, width, height, SWP_NOACTIVATE | SWP_SHOWWINDOW);
    if (!tab.hasAppliedState || tab.lastWidth != width || tab.lastHeight != height) {
        tab.controller->put_Bounds({0, 0, width, height});
        tab.lastWidth = width;
        tab.lastHeight = height;
    }
    tab.controller->NotifyParentWindowPositionChanged();
    if (!tab.hasAppliedState || !tab.lastVisible) {
        tab.controller->put_IsVisible(TRUE);
        tab.lastVisible = true;
    }
    tab.hasAppliedState = true;
    tab.appliedGeometry = tab.geometry;
}
void suspendAll(bool minimized) {
    hostMinimized = minimized;
    for (auto& entry : tabs) {
        position(*entry.second);
    }
}
void findStatus(const wstring& id, ICoreWebView2Find* find) {
    INT32 index = -1, total = 0;
    find->get_ActiveMatchIndex(&index);
    find->get_MatchCount(&total);
    send(id, L"matches", std::to_wstring(index + 1) + L" " + std::to_wstring(total));
}
void findText(const wstring& id, Tab& tab, const wstring& term) {
    ComPtr<ICoreWebView2Environment15> env;
    ComPtr<ICoreWebView2FindOptions> options;
    if (!tab.find || FAILED(environment.As(&env)) || FAILED(env->CreateFindOptions(&options))) {
        send(id,L"unavailable",L"find");
        return;
    }
    tab.find->Stop();
    if (term.empty()) return;
    options->put_FindTerm(term.c_str());
    options->put_ShouldHighlightAllMatches(TRUE);
    options->put_SuppressDefaultFindDialog(TRUE);
    tab.find->Start(options.Get(),Callback<ICoreWebView2FindStartCompletedHandler>([id](HRESULT hr) -> HRESULT {
        if (auto current = lookup(id); current && current->find && SUCCEEDED(hr)) findStatus(id,current->find.Get());
        return S_OK;
    }).Get());
}
void readArticle(const wstring& id, Tab& tab) {
    // A fixed script returns plain, visible text only, in response to a reader command.
    const auto navigation = tab.navigation;
    const auto hr = tab.page->ExecuteScript(
        LR"JS((() => {
           const article = [...document.querySelectorAll('article, [role=main], main')].filter(el => el.offsetHeight);
           const root = article.sort((a,b) => b.innerText.length - a.innerText.length)[0] || document.body;
           if (!root) return '';
           const paragraphs = [...root.querySelectorAll('h2,h3,p,blockquote,li')].filter(el =>
             el.offsetHeight && !el.closest('nav,form,footer,aside,[aria-hidden=true]') && !el.querySelector('p,li'));
           const text = paragraphs.map(el => el.innerText.trim()).filter(Boolean).join('\n\n');
           return (text.length > 80 ? text : root.innerText).trim().slice(0,160000);
        })())JS",
        Callback<ICoreWebView2ExecuteScriptCompletedHandler>(
            [id,navigation](HRESULT result,LPCWSTR json) -> HRESULT {
                const auto current = lookup(id);
                if (current && current->navigation == navigation)
                    send(id,L"article",SUCCEEDED(result) && json && wcslen(json) < 1000000 ? json : L"null");
                return S_OK;
            }).Get());
    if (FAILED(hr)) send(id,L"article",L"null");
}
void handleKey(const wstring& id, ICoreWebView2AcceleratorKeyPressedEventArgs* event) {
    COREWEBVIEW2_KEY_EVENT_KIND kind{};
    UINT key = 0;
    event->get_KeyEventKind(&kind);
    event->get_VirtualKey(&key);
    if (kind != COREWEBVIEW2_KEY_EVENT_KIND_KEY_DOWN && kind != COREWEBVIEW2_KEY_EVENT_KIND_SYSTEM_KEY_DOWN) return;
    const bool ctrl = (GetKeyState(VK_CONTROL) & 0x8000) != 0;
    const bool alt = (GetKeyState(VK_MENU) & 0x8000) != 0;
    const bool shift = (GetKeyState(VK_SHIFT) & 0x8000) != 0;
    if (alt && key == VK_F4) {
        event->put_Handled(TRUE);
        PostMessageW(window, WM_CLOSE, 0, 0);
        return;
    }
    const bool browserKey = ctrl && ((key >= '0' && key <= '9') || key == VK_TAB || key == VK_SPACE ||
        key == VK_OEM_4 || key == VK_OEM_6 || key == VK_OEM_5 || key == VK_OEM_PLUS || key == VK_OEM_MINUS ||
        key == 'D' || key == 'F' || key == 'L' || key == 'N' || key == 'P' || key == 'Q' || key == 'R' ||
        key == 'T' || key == 'W' || key == 'Y' || key == 'M' || key == 'H');
    if (!browserKey && key != VK_F3 && key != VK_F4 && key != VK_F10 && key != VK_F11) return;
    event->put_Handled(TRUE);
    // Accelerator callbacks run synchronously. Move focus and send the command after returning.
    pendingKeys.emplace_back(id, std::to_wstring(key) + L" " + std::to_wstring(ctrl) +
        L" " + std::to_wstring(shift) + L" " + std::to_wstring(alt));
    PostMessageW(window, dispatchKey, 0, 0);
}
void forwardKey() {
    if (pendingKeys.empty()) return;
    const auto key = pendingKeys.front();
    pendingKeys.pop_front();
    if (!controller || !lookup(key.first)) return;
    controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
    send(key.first, L"key", key.second);
}

#include "web-downloads.h"

HRESULT configure(const wstring& id, Tab& tab) {
    auto page = tab.page.Get();
    ComPtr<ICoreWebView2Settings> settings;
    if (FAILED(page->get_Settings(&settings)) ||
        FAILED(settings->put_IsWebMessageEnabled(FALSE)) ||
        FAILED(settings->put_AreHostObjectsAllowed(FALSE))) return E_FAIL;
    settings->put_AreDevToolsEnabled(FALSE);
    settings->put_IsStatusBarEnabled(FALSE);
    settings->put_IsZoomControlEnabled(FALSE);
    settings->put_AreDefaultContextMenusEnabled(FALSE);
    ComPtr<ICoreWebView2Settings3> keys;
    if (SUCCEEDED(settings.As(&keys))) keys->put_AreBrowserAcceleratorKeysEnabled(FALSE);
    ComPtr<ICoreWebView2Settings4> forms;
    if (SUCCEEDED(settings.As(&forms))) {
        forms->put_IsPasswordAutosaveEnabled(FALSE);
        forms->put_IsGeneralAutofillEnabled(FALSE);
    }
    EventRegistrationToken token{};
    auto hr = page->add_NavigationStarting(Callback<ICoreWebView2NavigationStartingEventHandler>(
        [id](ICoreWebView2*, ICoreWebView2NavigationStartingEventArgs* event) -> HRESULT {
            LPWSTR uri = nullptr;
            event->get_Uri(&uri);
            const auto address = takeString(uri);
            auto current = lookup(id);
            if (!current || !webAddress(address)) {
                event->put_Cancel(TRUE);
                send(id,L"blocked");
                return S_OK;
            }
            event->get_NavigationId(&current->navigation);
            send(id, L"loading", address);
            return S_OK;
        }).Get(), &token);
    if (FAILED(hr)) return hr;
    hr = page->add_NewWindowRequested(Callback<ICoreWebView2NewWindowRequestedEventHandler>(
        [id](ICoreWebView2*, ICoreWebView2NewWindowRequestedEventArgs* event) -> HRESULT {
            event->put_Handled(TRUE);
            BOOL user = FALSE;
            event->get_IsUserInitiated(&user);
            LPWSTR uri = nullptr;
            event->get_Uri(&uri);
            const auto url = takeString(uri);
            if (user && webAddress(url)) send(id, L"newtab", url);
            return S_OK;
        }).Get(), &token);
    if (FAILED(hr)) return hr;
    ComPtr<ICoreWebView2_18> schemes;
    if (FAILED(tab.page.As(&schemes))) return E_NOINTERFACE;
    hr = schemes->add_LaunchingExternalUriScheme(Callback<ICoreWebView2LaunchingExternalUriSchemeEventHandler>(
        [](ICoreWebView2*, ICoreWebView2LaunchingExternalUriSchemeEventArgs* event) -> HRESULT {
            return event->put_Cancel(TRUE);
        }).Get(), &token);
    if (FAILED(hr)) return hr;
    hr = registerDownloads(id, tab);
    if (FAILED(hr)) return hr;
    page->add_SourceChanged(Callback<ICoreWebView2SourceChangedEventHandler>(
        [id](ICoreWebView2* sender, ICoreWebView2SourceChangedEventArgs*) -> HRESULT {
            LPWSTR raw = nullptr;
            sender->get_Source(&raw);
            const auto uri = takeString(raw);
            if (webAddress(uri)) send(id, L"source", uri);
            return S_OK;
        }).Get(), &token);
    page->add_DocumentTitleChanged(Callback<ICoreWebView2DocumentTitleChangedEventHandler>(
        [id](ICoreWebView2* sender, IUnknown*) -> HRESULT {
            LPWSTR raw = nullptr;
            sender->get_DocumentTitle(&raw);
            send(id, L"title", takeString(raw).substr(0, 180));
            return S_OK;
        }).Get(), &token);
    page->add_HistoryChanged(Callback<ICoreWebView2HistoryChangedEventHandler>(
        [id](ICoreWebView2* sender, IUnknown*) -> HRESULT {
            historyState(id, sender);
            return S_OK;
        }).Get(), &token);
    page->add_NavigationCompleted(Callback<ICoreWebView2NavigationCompletedEventHandler>(
        [id](ICoreWebView2* sender, ICoreWebView2NavigationCompletedEventArgs* event) -> HRESULT {
            const auto current = lookup(id);
            UINT64 navigation;
            event->get_NavigationId(&navigation);
            if (!current || current->navigation != navigation) return S_OK;
            BOOL ok = FALSE;
            event->get_IsSuccess(&ok);
            COREWEBVIEW2_WEB_ERROR_STATUS status{};
            event->get_WebErrorStatus(&status);
            historyState(id,sender);
            if (ok) {
                send(id,L"loaded");
                preview(id);
            } else if (status == COREWEBVIEW2_WEB_ERROR_STATUS_OPERATION_CANCELED ||
                       status == COREWEBVIEW2_WEB_ERROR_STATUS_CONNECTION_ABORTED) {
                send(id,L"stopped");
            } else send(id,L"error",std::to_wstring(status));
            current->hasCompletedNavigation = true;
            if (current->hasAppliedState && !current->lastVisible) {
                suspendTab(*current);
            }
            return S_OK;
        }).Get(), &token);
    page->add_ProcessFailed(Callback<ICoreWebView2ProcessFailedEventHandler>(
        [id](ICoreWebView2*, ICoreWebView2ProcessFailedEventArgs* event) -> HRESULT {
            COREWEBVIEW2_PROCESS_FAILED_KIND failed{};
            event->get_ProcessFailedKind(&failed);
            if (failed == COREWEBVIEW2_PROCESS_FAILED_KIND_RENDER_PROCESS_EXITED ||
                failed == COREWEBVIEW2_PROCESS_FAILED_KIND_BROWSER_PROCESS_EXITED) send(id,L"unavailable",L"page");
            return S_OK;
        }).Get(),&token);
    tab.controller->add_GotFocus(Callback<ICoreWebView2FocusChangedEventHandler>(
        [id](ICoreWebView2Controller*, IUnknown*) -> HRESULT {
            send(id,L"focus");
            return S_OK;
        }).Get(),&token);
    tab.controller->add_AcceleratorKeyPressed(Callback<ICoreWebView2AcceleratorKeyPressedEventHandler>(
        [id](ICoreWebView2Controller*, ICoreWebView2AcceleratorKeyPressedEventArgs* event) -> HRESULT {
            handleKey(id,event);
            return S_OK;
        }).Get(),&token);
    ComPtr<ICoreWebView2_28> search;
    if (SUCCEEDED(tab.page.As(&search)) && SUCCEEDED(search->get_Find(&tab.find))) {
        tab.find->add_MatchCountChanged(Callback<ICoreWebView2FindMatchCountChangedEventHandler>(
            [id](ICoreWebView2Find* find,IUnknown*) -> HRESULT {findStatus(id,find);return S_OK;}).Get(),&token);
        tab.find->add_ActiveMatchIndexChanged(Callback<ICoreWebView2FindActiveMatchIndexChangedEventHandler>(
            [id](ICoreWebView2Find* find,IUnknown*) -> HRESULT {findStatus(id,find);return S_OK;}).Get(),&token);
    }
    return S_OK;
}

void discard(const wstring& id) {
    closeDownloads(id);
    auto removed = tabs.extract(id);
}
void shutdown() {
    pendingKeys.clear();
    while (!tabs.empty()) discard(tabs.begin()->first);
}
void open(const wstring& id, const wstring& url, bool inPrivate) {
    if (lookup(id) || !webAddress(url)) return;
    ComPtr<ICoreWebView2Environment10> env;
    ComPtr<ICoreWebView2ControllerOptions> options;
    if (FAILED(environment.As(&env)) || FAILED(env->CreateCoreWebView2ControllerOptions(&options)) ||
        FAILED(options->put_ProfileName(L"PracticeBrowser")) || FAILED(options->put_IsInPrivateModeEnabled(inPrivate))) {
        send(id,L"unavailable");return;
    }
    auto tab = std::make_unique<Tab>();
    tab->pane = CreateWindowExW(0,L"STATIC",L"",WS_CHILD | WS_CLIPSIBLINGS | WS_CLIPCHILDREN,
        0,0,1,1,window,nullptr,GetModuleHandleW(nullptr),nullptr);
    if (!tab->pane) {send(id,L"unavailable");return;}
    const auto pane = tab->pane;
    tab->id = id;
    tab->address = url;
    tabs[id] = std::move(tab);
    auto hr = env->CreateCoreWebView2ControllerWithOptions(pane,options.Get(),
        Callback<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler>(
            [id,pane](HRESULT status,ICoreWebView2Controller* created) -> HRESULT {
                auto tab = lookup(id);
                if (!tab || tab->pane != pane) {
                    if (created) created->Close();
                    return S_OK;
                }
                if (FAILED(status) || !created) {send(id,L"unavailable");return S_OK;}
                tab->controller = created;
                if (FAILED(created->get_CoreWebView2(&tab->page)) || FAILED(configure(id,*tab))) {
                    send(id,L"unavailable");return S_OK;
                }
                created->put_ZoomFactor(tab->zoom);
                position(*tab);
                send(id,L"ready");
                if (FAILED(tab->page->Navigate(tab->address.c_str()))) send(id,L"error");
                return S_OK;
            }).Get());
    if (FAILED(hr)) {discard(id);send(id,L"unavailable");}
}
// Only the separate browsing profile is eligible, even when no external tab is open.
void clearWebsiteData(const wstring& id) {
    ComPtr<ICoreWebView2Environment10> env;
    ComPtr<ICoreWebView2ControllerOptions> options;
    if (FAILED(environment.As(&env)) || FAILED(env->CreateCoreWebView2ControllerOptions(&options)) ||
        FAILED(options->put_ProfileName(L"PracticeBrowser")) || FAILED(options->put_IsInPrivateModeEnabled(FALSE))) {
        send(id,L"cleared",L"error");return;
    }
    const auto hr = env->CreateCoreWebView2ControllerWithOptions(window,options.Get(),
        Callback<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler>(
            [id](HRESULT result,ICoreWebView2Controller* created) -> HRESULT {
                if (FAILED(result) || !created) {send(id,L"cleared",L"error");return S_OK;}
                ComPtr<ICoreWebView2Controller> hidden=created;
                hidden->put_IsVisible(FALSE);
                ComPtr<ICoreWebView2> client;
                ComPtr<ICoreWebView2_13> browser;
                ComPtr<ICoreWebView2Profile> profile;
                ComPtr<ICoreWebView2Profile2> clearable;
                LPWSTR raw=nullptr;
                if (FAILED(hidden->get_CoreWebView2(&client)) || FAILED(client.As(&browser)) ||
                    FAILED(browser->get_Profile(&profile)) || FAILED(profile.As(&clearable)) ||
                    FAILED(profile->get_ProfileName(&raw)) || _wcsicmp(raw,L"PracticeBrowser") != 0) {
                    CoTaskMemFree(raw);hidden->Close();send(id,L"cleared",L"error");return S_OK;
                }
                CoTaskMemFree(raw);
                const auto clear=clearable->ClearBrowsingDataAll(
                    Callback<ICoreWebView2ClearBrowsingDataCompletedHandler>([hidden,id](HRESULT status) -> HRESULT {
                        hidden->Close();
                        send(id,L"cleared",SUCCEEDED(status)?L"ok":L"error");
                        return S_OK;
                    }).Get());
                if (FAILED(clear)) {hidden->Close();send(id,L"cleared",L"error");}
                return S_OK;
            }).Get());
    if (FAILED(hr)) send(id,L"cleared",L"error");
}
void receive(const wstring& message) {
    const auto first = message.find(L'|',4);
    if (first == wstring::npos) return;
    const auto next = message.find(L'|',first+1);
    if (next == wstring::npos) return;
    const auto id = message.substr(4,first-4);
    const auto action = message.substr(first+1,next-first-1);
    const auto value = message.substr(next+1);
    if (id.size()!=33 || id.find_first_not_of(L"x0123456789abcdef") != wstring::npos) return;
    if (action == L"clearData") {clearWebsiteData(id);return;}
    if (action == L"open" || action == L"private") {open(id,value,action==L"private");return;}
    if (action == L"close") {discard(id);return;}
    auto tab = lookup(id);
    if (!tab) return;
    if (action == L"frame") {
        const bool minimized = hostMinimized || IsIconic(window);
        const bool wantVisible = !minimized && !value.empty();
        if (tab->hasAppliedState && tab->geometry == value &&
            tab->lastVisible == wantVisible &&
            (!wantVisible || tab->appliedGeometry == value)) {
            return;
        }
        tab->geometry = value;
        position(*tab);
    } else if (action == L"zoom") {
        const double nextZoom = std::clamp(_wtoi(value.c_str()),60,220) * .01;
        if (nextZoom != tab->zoom) {
            tab->zoom = nextZoom;
            if (tab->controller) tab->controller->put_ZoomFactor(tab->zoom);
        }
    } else if (action == L"navigate" && webAddress(value)) {
        tab->address = value;
        resumeTab(*tab);
        if (tab->page && FAILED(tab->page->Navigate(value.c_str()))) send(id,L"error");
    } else if (tab->page) {
        if (action == L"back") { resumeTab(*tab); tab->page->GoBack(); }
        else if (action == L"forward") { resumeTab(*tab); tab->page->GoForward(); }
        else if (action == L"stop") tab->page->Stop();
        else if (action == L"reload") { resumeTab(*tab); tab->page->Reload(); }
        else if (action == L"print") { resumeTab(*tab); printPage(id,*tab); }
        else if (action == L"article") { resumeTab(*tab); readArticle(id,*tab); }
        else if (action == L"preview") preview(id);
        else if (action == L"find") { resumeTab(*tab); findText(id,*tab,value); }
        else if (action == L"next" && tab->find) tab->find->FindNext();
        else if (action == L"previous" && tab->find) tab->find->FindPrevious();
        else if (action == L"accept" || action == L"reject") {
            auto it = downloads.find(value);
            if (it != downloads.end() && it->second->tab == id) {
                if (action == L"accept") acceptDownload(value);
                else cancelDownload(value);
            }
        }
    }
}
} // namespace browser

