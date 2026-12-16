#pragma once

constexpr INT64 byteLimit = 24 * 1024 * 1024;
struct Download {
    wstring tab, path;
    ComPtr<ICoreWebView2DownloadStartingEventArgs> request;
    ComPtr<ICoreWebView2Deferral> deferral;
    ComPtr<ICoreWebView2DownloadOperation> operation;
    ~Download() {
        if (!path.empty()) DeleteFileW(path.c_str());
    }
};
using Job = std::shared_ptr<Download>;
std::map<wstring, Job> downloads;
unsigned nextDownload = 0;

void deliverStream(const wstring& id, const wstring& key, IStream* stream) {
    STATSTG stat{};
    if (!stream || FAILED(stream->Stat(&stat,STATFLAG_NONAME)) || stat.cbSize.QuadPart > byteLimit) {
        send(id,L"downloadFailed",key);
        return;
    }
    constexpr ULONG chunkSize = 192 * 1024;
    std::vector<BYTE> block(chunkSize);
    DWORD flags = CRYPT_STRING_BASE64 | CRYPT_STRING_NOCRLF;
    std::vector<wchar_t> buffer(chunkSize * 2);
    // Newly returned download and PDF streams start at byte zero. Some are forward-only.
    for (ULONG left = stat.cbSize.LowPart; left > 0;) {
        const ULONG count = std::min(left,chunkSize);
        ULONG read = 0;
        DWORD length = static_cast<DWORD>(buffer.size());
        if (FAILED(stream->Read(block.data(),count,&read)) || read != count ||
            !CryptBinaryToStringW(block.data(),count,flags,buffer.data(),&length)) {
            send(id,L"downloadFailed",key);return;
        }
        send(id,L"chunk",key+L" "+wstring(buffer.data(),length));
        left -= count;
    }
    send(id,L"downloaded",key);
}
void cancelDownload(const wstring& key) {
    const auto it = downloads.find(key);
    if (it == downloads.end()) return;
    auto job = it->second;
    downloads.erase(it);
    if (job->deferral) {
        job->request->put_Cancel(TRUE);
        job->deferral->Complete();
    } else if (job->operation) job->operation->Cancel();
}
void closeDownloads(const wstring& id) {
    std::vector<wstring> keys;
    for (const auto& [key,job]:downloads) if (job->tab == id) keys.push_back(key);
    for (const auto& key:keys) cancelDownload(key);
}
HRESULT registerDownloads(const wstring& id, Tab& tab) {
    ComPtr<ICoreWebView2_4> client;
    if (FAILED(tab.page.As(&client))) return E_NOINTERFACE;
    EventRegistrationToken token{};
    return client->add_DownloadStarting(Callback<ICoreWebView2DownloadStartingEventHandler>(
        [id](ICoreWebView2*, ICoreWebView2DownloadStartingEventArgs* args) -> HRESULT {
            args->put_Handled(TRUE);
            auto job = std::make_shared<Download>();
            job->tab = id;
            job->request = args;
            INT64 total = 0;
            if (!lookup(id) || downloads.size() >= 3 || FAILED(args->get_DownloadOperation(&job->operation)) ||
                FAILED(job->operation->get_TotalBytesToReceive(&total)) || total > byteLimit ||
                FAILED(args->GetDeferral(&job->deferral))) {
                args->put_Cancel(TRUE);send(id,L"downloadFailed");return S_OK;
            }
            const auto key = std::to_wstring(++nextDownload);
            LPWSTR raw = nullptr;
            args->get_ResultFilePath(&raw);
            const auto file = takeString(raw);
            downloads[key] = job;
            send(id,L"offer",key+L" "+PathFindFileNameW(file.c_str()));
            return S_OK;
        }).Get(),&token);
}
void acceptDownload(const wstring& key) {
    auto it = downloads.find(key);
    if (it == downloads.end() || !it->second->deferral) return;
    auto job = it->second;
    GUID guid{};
    wchar_t name[42]{},dir[MAX_PATH+1]{};
    const auto count = GetTempPathW(MAX_PATH,dir);
    auto reject = [&](){send(job->tab,L"downloadFailed",key);cancelDownload(key);};
    if (!count || count >= MAX_PATH || FAILED(CoCreateGuid(&guid)) || !StringFromGUID2(guid,name,42)) {
        reject();return;
    }
    // The server-provided basename is only ever displayed in the practice desktop.
    // Use an unpredictable, application-generated path on Windows.
    const auto path = wstring(dir)+L"MacPractice-"+name+L".bin";
    if (GetFileAttributesW(path.c_str()) != INVALID_FILE_ATTRIBUTES ||
        FAILED(job->request->put_ResultFilePath(path.c_str()))) {
        reject();return;
    }
    job->path = path;
    EventRegistrationToken token{};
    auto hr = job->operation->add_StateChanged(Callback<ICoreWebView2StateChangedEventHandler>(
        [key](ICoreWebView2DownloadOperation* op,IUnknown*) -> HRESULT {
            auto it = downloads.find(key);
            if (it == downloads.end()) return S_OK;
            COREWEBVIEW2_DOWNLOAD_STATE state{};
            if (FAILED(op->get_State(&state)) || state == COREWEBVIEW2_DOWNLOAD_STATE_IN_PROGRESS) return S_OK;
            auto finished = it->second;
            downloads.erase(it);
            ComPtr<IStream> input;
            if (state == COREWEBVIEW2_DOWNLOAD_STATE_COMPLETED)
                SHCreateStreamOnFileEx(finished->path.c_str(),STGM_READ | STGM_SHARE_DENY_WRITE,0,FALSE,nullptr,&input);
            deliverStream(finished->tab,key,input.Get());
            return S_OK;
        }).Get(),&token);
    if (FAILED(hr)) {reject();return;}
    hr = job->operation->add_BytesReceivedChanged(Callback<ICoreWebView2BytesReceivedChangedEventHandler>(
        [key](ICoreWebView2DownloadOperation* op,IUnknown*) -> HRESULT {
            INT64 received = 0;
            if (SUCCEEDED(op->get_BytesReceived(&received)) && received > byteLimit) op->Cancel();
            return S_OK;
        }).Get(),&token);
    if (FAILED(hr)) {reject();return;}
    job->deferral->Complete();
    job->deferral.Reset();
    job->request.Reset();
}
void printPage(const wstring& id, Tab& tab) {
    ComPtr<ICoreWebView2_16> printable;
    if (FAILED(tab.page.As(&printable))) {send(id,L"downloadFailed",L"print");return;}
    auto hr = printable->PrintToPdfStream(nullptr,Callback<ICoreWebView2PrintToPdfStreamCompletedHandler>(
        [id](HRESULT status,IStream* pdf) -> HRESULT {
            if (lookup(id)) deliverStream(id,L"print",SUCCEEDED(status)?pdf:nullptr);
            return S_OK;
        }).Get());
    if (FAILED(hr)) send(id,L"downloadFailed",L"print");
}
