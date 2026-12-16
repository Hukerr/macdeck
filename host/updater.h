#pragma once

namespace updater {
using std::string;
using std::wstring;
namespace fs = std::filesystem;

constexpr UINT dispatchMsg = WM_APP + 20;
constexpr wchar_t currentVersion[] = L"12.1.0";
constexpr wchar_t releaseApiUrl[] = L"https://api.github.com/repos/Hukerr/macdeck/releases/latest";
constexpr wchar_t fallbackReleaseUrl[] = L"https://github.com/Hukerr/macdeck/releases/latest";
constexpr wchar_t allowedRepoPrefix[] = L"https://github.com/Hukerr/macdeck/";
constexpr wchar_t allowedDownloadPrefix[] = L"https://github.com/Hukerr/macdeck/releases/download/";

struct ReleaseInfo {
    wstring tag;
    wstring title;
    wstring htmlUrl;
    wstring publishedAt;
    wstring notes;
    wstring assetName;
    wstring assetUrl;
    uint64_t assetSize = 0;
    bool assetIsZip = false;
    wstring sumsUrl;
};

std::mutex queueMutex;
std::deque<wstring> outbound;
std::mutex stateMutex;
ReleaseInfo latestInfo;
wstring stagedExePath;
wstring stagedDirPath;
wstring stagedSha256;
bool pendingApply = false;
std::atomic<bool> busy{false};
std::atomic<bool> cancelled{false};
std::atomic<bool> shuttingDown{false};
std::mutex handleMutex;
HINTERNET activeRequest = nullptr;
std::thread worker;

wstring utf8ToWide(const string& input) {
    if (input.empty()) return {};
    const int needed = MultiByteToWideChar(CP_UTF8, 0, input.data(), static_cast<int>(input.size()), nullptr, 0);
    if (needed <= 0) return {};
    wstring out(static_cast<size_t>(needed), L'\0');
    MultiByteToWideChar(CP_UTF8, 0, input.data(), static_cast<int>(input.size()), out.data(), needed);
    return out;
}

string wideToUtf8(const wstring& input) {
    if (input.empty()) return {};
    const int needed = WideCharToMultiByte(CP_UTF8, 0, input.data(), static_cast<int>(input.size()), nullptr, 0, nullptr, nullptr);
    if (needed <= 0) return {};
    string out(static_cast<size_t>(needed), '\0');
    WideCharToMultiByte(CP_UTF8, 0, input.data(), static_cast<int>(input.size()), out.data(), needed, nullptr, nullptr);
    return out;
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
                    wchar_t buf[8];
                    swprintf_s(buf, L"\\u%04x", static_cast<unsigned>(ch));
                    out += buf;
                } else {
                    out.push_back(ch);
                }
        }
    }
    return out;
}

void enqueue(const wstring& type, const wstring& payload = {}) {
    if (shuttingDown.load()) return;
    {
        std::lock_guard<std::mutex> lock(queueMutex);
        outbound.push_back(L"update|" + type + L"|" + payload);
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

void setActiveRequest(HINTERNET req) {
    std::lock_guard<std::mutex> lock(handleMutex);
    activeRequest = req;
}

void abortActiveRequest() {
    std::lock_guard<std::mutex> lock(handleMutex);
    if (activeRequest) {
        WinHttpCloseHandle(activeRequest);
        activeRequest = nullptr;
    }
}

bool validRepoUrl(const wstring& url, const wchar_t* prefix) {
    if (url.size() > 2048 || url.rfind(prefix, 0) != 0) return false;
    return url.find_first_of(L" \r\n\t\"<>|") == wstring::npos;
}

void appendUtf8CodePoint(string& out, uint32_t cp) {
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

bool parseHex4(const string& src, size_t pos, uint32_t& value) {
    if (pos + 4 > src.size()) return false;
    value = 0;
    for (size_t i = 0; i < 4; ++i) {
        const char c = src[pos + i];
        value <<= 4;
        if (c >= '0' && c <= '9') value |= static_cast<uint32_t>(c - '0');
        else if (c >= 'a' && c <= 'f') value |= static_cast<uint32_t>(c - 'a' + 10);
        else if (c >= 'A' && c <= 'F') value |= static_cast<uint32_t>(c - 'A' + 10);
        else return false;
    }
    return true;
}

bool readJsonString(const string& src, size_t& pos, string& out) {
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
                    if (cp >= 0xD800 && cp <= 0xDBFF && pos + 6 <= src.size() && src[pos] == '\\' && src[pos + 1] == 'u') {
                        uint32_t low = 0;
                        if (parseHex4(src, pos + 2, low) && low >= 0xDC00 && low <= 0xDFFF) {
                            pos += 6;
                            cp = 0x10000 + (((cp - 0xD800) << 10) | (low - 0xDC00));
                        }
                    }
                    appendUtf8CodePoint(out, cp);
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

void skipJsonWhitespace(const string& src, size_t& pos) {
    while (pos < src.size() && (src[pos] == ' ' || src[pos] == '\t' || src[pos] == '\r' || src[pos] == '\n')) ++pos;
}

bool skipJsonValue(const string& src, size_t& pos) {
    skipJsonWhitespace(src, pos);
    if (pos >= src.size()) return false;
    const char c = src[pos];
    if (c == '"') {
        string dummy;
        return readJsonString(src, pos, dummy);
    }
    if (c == '{' || c == '[') {
        const char open = c;
        const char close = c == '{' ? '}' : ']';
        int depth = 0;
        while (pos < src.size()) {
            const char ch = src[pos];
            if (ch == '"') {
                string dummy;
                if (!readJsonString(src, pos, dummy)) return false;
                continue;
            }
            if (ch == open) ++depth;
            else if (ch == close && --depth == 0) { ++pos; return true; }
            ++pos;
        }
        return false;
    }
    while (pos < src.size() && src[pos] != ',' && src[pos] != '}' && src[pos] != ']' &&
           src[pos] != ' ' && src[pos] != '\r' && src[pos] != '\n' && src[pos] != '\t') {
        ++pos;
    }
    return true;
}

bool readJsonUint64(const string& src, size_t& pos, uint64_t& out) {
    skipJsonWhitespace(src, pos);
    const size_t start = pos;
    while (pos < src.size() && src[pos] >= '0' && src[pos] <= '9') ++pos;
    if (pos == start) return false;
    try {
        out = std::stoull(src.substr(start, pos - start));
        return true;
    } catch (...) {
        return false;
    }
}

bool parseAssetsArray(const string& src, size_t& pos, ReleaseInfo& info) {
    skipJsonWhitespace(src, pos);
    if (pos >= src.size() || src[pos] != '[') return false;
    ++pos;
    wstring exeName, exeUrl, zipName, zipUrl;
    uint64_t exeSize = 0, zipSize = 0;
    while (pos < src.size()) {
        skipJsonWhitespace(src, pos);
        if (pos < src.size() && src[pos] == ']') {
            ++pos;
            if (!exeUrl.empty()) {
                info.assetName = exeName;
                info.assetUrl = exeUrl;
                info.assetSize = exeSize;
                info.assetIsZip = false;
            } else if (!zipUrl.empty()) {
                info.assetName = zipName;
                info.assetUrl = zipUrl;
                info.assetSize = zipSize;
                info.assetIsZip = true;
            }
            return true;
        }
        if (pos >= src.size() || src[pos] != '{') {
            if (!skipJsonValue(src, pos)) return false;
        } else {
            ++pos;
            wstring name, downloadUrl;
            uint64_t size = 0;
            while (pos < src.size()) {
                skipJsonWhitespace(src, pos);
                if (pos < src.size() && src[pos] == '}') { ++pos; break; }
                string key;
                if (!readJsonString(src, pos, key)) return false;
                skipJsonWhitespace(src, pos);
                if (pos >= src.size() || src[pos] != ':') return false;
                ++pos;
                skipJsonWhitespace(src, pos);
                if (key == "name" && pos < src.size() && src[pos] == '"') {
                    string val;
                    if (!readJsonString(src, pos, val)) return false;
                    name = utf8ToWide(val);
                } else if (key == "browser_download_url" && pos < src.size() && src[pos] == '"') {
                    string val;
                    if (!readJsonString(src, pos, val)) return false;
                    downloadUrl = utf8ToWide(val);
                } else if (key == "size") {
                    readJsonUint64(src, pos, size);
                } else {
                    if (!skipJsonValue(src, pos)) return false;
                }
                skipJsonWhitespace(src, pos);
                if (pos < src.size() && src[pos] == ',') ++pos;
            }
            if (validRepoUrl(downloadUrl, allowedDownloadPrefix)) {
                wstring lowerName = name;
                std::transform(lowerName.begin(), lowerName.end(), lowerName.begin(), towlower);
                if (lowerName == L"sha256sums.txt") {
                    info.sumsUrl = downloadUrl;
                } else if (lowerName.size() > 4 && lowerName.rfind(L".exe") == lowerName.size() - 4) {
                    if (exeUrl.empty() || lowerName == L"macdeck.exe" ||
                        (exeName != L"MacDeck.exe" && lowerName.find(L"macdeck") != wstring::npos)) {
                        exeName = name;
                        exeUrl = downloadUrl;
                        exeSize = size;
                    }
                } else if (lowerName.size() > 4 && lowerName.rfind(L".zip") == lowerName.size() - 4) {
                    if (zipUrl.empty() || lowerName.find(L"win-x64") != wstring::npos) {
                        zipName = name;
                        zipUrl = downloadUrl;
                        zipSize = size;
                    }
                }
            }
        }
        skipJsonWhitespace(src, pos);
        if (pos < src.size() && src[pos] == ',') ++pos;
    }
    return false;
}

bool parseReleaseJson(const string& json, ReleaseInfo& info) {
    size_t pos = 0;
    skipJsonWhitespace(json, pos);
    if (pos >= json.size() || json[pos] != '{') return false;
    ++pos;
    while (pos < json.size()) {
        skipJsonWhitespace(json, pos);
        if (pos < json.size() && json[pos] == '}') { ++pos; break; }
        string key;
        if (!readJsonString(json, pos, key)) return false;
        skipJsonWhitespace(json, pos);
        if (pos >= json.size() || json[pos] != ':') return false;
        ++pos;
        skipJsonWhitespace(json, pos);
        if ((key == "tag_name" || key == "name" || key == "html_url" || key == "published_at" || key == "body") &&
            pos < json.size() && json[pos] == '"') {
            string val;
            if (!readJsonString(json, pos, val)) return false;
            const wstring wide = utf8ToWide(val);
            if (key == "tag_name") info.tag = wide;
            else if (key == "name") info.title = wide;
            else if (key == "html_url") info.htmlUrl = wide;
            else if (key == "published_at") info.publishedAt = wide;
            else if (key == "body") info.notes = wide.substr(0, 6000);
        } else if (key == "assets") {
            if (!parseAssetsArray(json, pos, info)) return false;
        } else {
            if (!skipJsonValue(json, pos)) return false;
        }
        skipJsonWhitespace(json, pos);
        if (pos < json.size() && json[pos] == ',') ++pos;
    }
    return !info.tag.empty();
}

std::array<int, 3> parseVersionTuple(const wstring& raw) {
    std::array<int, 3> parts{0, 0, 0};
    size_t i = 0;
    while (i < raw.size() && (raw[i] == L'v' || raw[i] == L'V' || raw[i] == L' ')) ++i;
    int slot = 0;
    while (i < raw.size() && slot < 3) {
        if (raw[i] >= L'0' && raw[i] <= L'9') {
            int num = 0;
            while (i < raw.size() && raw[i] >= L'0' && raw[i] <= L'9') {
                num = std::min(99999, num * 10 + (raw[i] - L'0'));
                ++i;
            }
            parts[static_cast<size_t>(slot++)] = num;
            if (i < raw.size() && raw[i] == L'.') ++i;
            else break;
        } else {
            break;
        }
    }
    return parts;
}

bool isNewerVersion(const wstring& candidate, const wstring& current) {
    const auto a = parseVersionTuple(candidate);
    const auto b = parseVersionTuple(current);
    return a > b;
}

bool httpGet(const wstring& url, const wchar_t* acceptHeader, string* outBuffer, const fs::path* outFile,
             uint64_t expectedSize, bool reportProgress, wstring& errorOut) {
    URL_COMPONENTSW parts{};
    parts.dwStructSize = sizeof(parts);
    wchar_t host[256]{};
    wchar_t pathBuf[2048]{};
    parts.lpszHostName = host;
    parts.dwHostNameLength = static_cast<DWORD>(std::size(host));
    parts.lpszUrlPath = pathBuf;
    parts.dwUrlPathLength = static_cast<DWORD>(std::size(pathBuf));
    if (!WinHttpCrackUrl(url.c_str(), static_cast<DWORD>(url.size()), 0, &parts) ||
        parts.nScheme != INTERNET_SCHEME_HTTPS) {
        errorOut = L"无效的 HTTPS 更新地址。";
        return false;
    }
    const wstring agent = wstring(L"MacDeck/") + currentVersion;
    HINTERNET session = WinHttpOpen(agent.c_str(), WINHTTP_ACCESS_TYPE_AUTOMATIC_PROXY,
                                    WINHTTP_NO_PROXY_NAME, WINHTTP_NO_PROXY_BYPASS, 0);
    if (!session) {
        session = WinHttpOpen(agent.c_str(), WINHTTP_ACCESS_TYPE_DEFAULT_PROXY,
                              WINHTTP_NO_PROXY_NAME, WINHTTP_NO_PROXY_BYPASS, 0);
    }
    if (!session) {
        errorOut = L"无法初始化系统网络组件。";
        return false;
    }
    WinHttpSetTimeouts(session, 10000, 12000, 15000, 30000);
    DWORD protocols = WINHTTP_FLAG_SECURE_PROTOCOL_TLS1_2 | WINHTTP_FLAG_SECURE_PROTOCOL_TLS1_3;
    WinHttpSetOption(session, WINHTTP_OPTION_SECURE_PROTOCOLS, &protocols, sizeof(protocols));

    HINTERNET connect = WinHttpConnect(session, host, parts.nPort, 0);
    if (!connect) {
        WinHttpCloseHandle(session);
        errorOut = L"无法连接到 GitHub 服务器。";
        return false;
    }
    HINTERNET request = WinHttpOpenRequest(connect, L"GET", pathBuf, nullptr, WINHTTP_NO_REFERER,
                                           WINHTTP_DEFAULT_ACCEPT_TYPES, WINHTTP_FLAG_SECURE);
    if (!request) {
        WinHttpCloseHandle(connect);
        WinHttpCloseHandle(session);
        errorOut = L"无法创建更新请求。";
        return false;
    }
    if (acceptHeader && *acceptHeader) {
        const wstring header = wstring(L"Accept: ") + acceptHeader + L"\r\n";
        WinHttpAddRequestHeaders(request, header.c_str(), static_cast<DWORD>(header.size()), WINHTTP_ADDREQ_FLAG_ADD);
    }
    setActiveRequest(request);
    bool ok = false;
    if (WinHttpSendRequest(request, WINHTTP_NO_ADDITIONAL_HEADERS, 0, WINHTTP_NO_REQUEST_DATA, 0, 0, 0) &&
        WinHttpReceiveResponse(request, nullptr)) {
        DWORD status = 0;
        DWORD statusLen = sizeof(status);
        WinHttpQueryHeaders(request, WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER,
                            WINHTTP_HEADER_NAME_BY_INDEX, &status, &statusLen, WINHTTP_NO_HEADER_INDEX);
        if (status == 200) {
            uint64_t total = expectedSize;
            wchar_t lenBuf[32]{};
            DWORD lenSize = sizeof(lenBuf);
            if (WinHttpQueryHeaders(request, WINHTTP_QUERY_CONTENT_LENGTH, WINHTTP_HEADER_NAME_BY_INDEX,
                                    lenBuf, &lenSize, WINHTTP_NO_HEADER_INDEX)) {
                try { total = std::stoull(lenBuf); } catch (...) {}
            }
            std::ofstream file;
            if (outFile) {
                file.open(*outFile, std::ios::binary | std::ios::trunc);
                if (!file) {
                    errorOut = L"无法写入本地临时更新文件。";
                }
            }
            if (!outFile || file) {
                std::vector<char> chunk(32768);
                uint64_t received = 0;
                int lastPercent = -1;
                constexpr uint64_t maxBytes = 64ULL * 1024 * 1024;
                ok = true;
                for (;;) {
                    if (cancelled.load() || shuttingDown.load()) {
                        ok = false;
                        break;
                    }
                    DWORD avail = 0;
                    if (!WinHttpQueryDataAvailable(request, &avail)) {
                        ok = false;
                        errorOut = L"网络传输中断，请重试。";
                        break;
                    }
                    if (avail == 0) break;
                    const DWORD toRead = std::min<DWORD>(avail, static_cast<DWORD>(chunk.size()));
                    DWORD read = 0;
                    if (!WinHttpReadData(request, chunk.data(), toRead, &read) || read == 0) {
                        ok = false;
                        errorOut = L"读取更新数据失败，请重试。";
                        break;
                    }
                    received += read;
                    if (received > maxBytes) {
                        ok = false;
                        errorOut = L"更新包体积异常，已中止下载。";
                        break;
                    }
                    if (outBuffer) outBuffer->append(chunk.data(), read);
                    if (outFile) file.write(chunk.data(), static_cast<std::streamsize>(read));
                    if (reportProgress) {
                        const int pct = total > 0 ? static_cast<int>(std::min<uint64_t>(100, received * 100 / total)) : 0;
                        if (pct != lastPercent) {
                            lastPercent = pct;
                            enqueue(L"progress", std::to_wstring(pct) + L"|" + std::to_wstring(received) + L"|" + std::to_wstring(total));
                        }
                    }
                }
                if (outFile && file.is_open()) file.close();
            }
        } else if (status == 403 || status == 429) {
            errorOut = L"GitHub 接口请求频率受限，请稍后再试或直接打开发布页。";
        } else {
            errorOut = L"GitHub 返回状态码 " + std::to_wstring(status) + L"。";
        }
    } else if (!cancelled.load()) {
        errorOut = L"无法连接 GitHub（请检查网络或代理设置）。";
    }
    setActiveRequest(nullptr);
    WinHttpCloseHandle(request);
    WinHttpCloseHandle(connect);
    WinHttpCloseHandle(session);
    return ok;
}

wstring sha256File(const fs::path& filePath) {
    std::ifstream in(filePath, std::ios::binary);
    if (!in) return {};
    HCRYPTPROV prov = 0;
    HCRYPTHASH hash = 0;
    if (!CryptAcquireContextW(&prov, nullptr, nullptr, PROV_RSA_AES, CRYPT_VERIFYCONTEXT)) return {};
    if (!CryptCreateHash(prov, CALG_SHA_256, 0, 0, &hash)) {
        CryptReleaseContext(prov, 0);
        return {};
    }
    std::vector<BYTE> buf(32768);
    while (in) {
        in.read(reinterpret_cast<char*>(buf.data()), static_cast<std::streamsize>(buf.size()));
        const auto got = static_cast<DWORD>(in.gcount());
        if (got > 0 && !CryptHashData(hash, buf.data(), got, 0)) {
            CryptDestroyHash(hash);
            CryptReleaseContext(prov, 0);
            return {};
        }
    }
    BYTE digest[32]{};
    DWORD digestLen = sizeof(digest);
    wstring hex;
    if (CryptGetHashParam(hash, HP_HASHVAL, digest, &digestLen, 0) && digestLen == 32) {
        static constexpr wchar_t digits[] = L"0123456789ABCDEF";
        hex.reserve(64);
        for (BYTE b : digest) {
            hex.push_back(digits[b >> 4]);
            hex.push_back(digits[b & 0xF]);
        }
    }
    CryptDestroyHash(hash);
    CryptReleaseContext(prov, 0);
    return hex;
}

bool isValidPeExe(const fs::path& filePath) {
    std::ifstream in(filePath, std::ios::binary);
    if (!in) return false;
    IMAGE_DOS_HEADER dos{};
    in.read(reinterpret_cast<char*>(&dos), sizeof(dos));
    if (!in || dos.e_magic != IMAGE_DOS_SIGNATURE || dos.e_lfanew < 0x40 || dos.e_lfanew > 0x100000) return false;
    in.seekg(dos.e_lfanew, std::ios::beg);
    DWORD sig = 0;
    in.read(reinterpret_cast<char*>(&sig), sizeof(sig));
    return in && sig == IMAGE_NT_SIGNATURE;
}

std::map<wstring, wstring> parseSha256Sums(const string& text) {
    std::map<wstring, wstring> sums;
    std::istringstream iss(text);
    string line;
    while (std::getline(iss, line)) {
        if (!line.empty() && line.back() == '\r') line.pop_back();
        if (line.size() < 66) continue;
        wstring hash = utf8ToWide(line.substr(0, 64));
        bool validHex = hash.size() == 64;
        for (wchar_t& ch : hash) {
            ch = static_cast<wchar_t>(towupper(ch));
            if (!((ch >= L'0' && ch <= L'9') || (ch >= L'A' && ch <= L'F'))) validHex = false;
        }
        if (!validHex) continue;
        size_t pos = 64;
        while (pos < line.size() && (line[pos] == ' ' || line[pos] == '\t' || line[pos] == '*')) ++pos;
        if (pos >= line.size()) continue;
        wstring name = utf8ToWide(line.substr(pos));
        std::transform(name.begin(), name.end(), name.begin(), towlower);
        sums[name] = hash;
    }
    return sums;
}

wstring escapePsSingle(const wstring& s) {
    wstring out;
    out.reserve(s.size() + 8);
    for (wchar_t c : s) {
        if (c == L'\'') out += L"''";
        else out.push_back(c);
    }
    return out;
}

bool runHiddenPowerShell(const wstring& scriptPath, bool wait) {
    wstring cmd = L"powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -File \"" + scriptPath + L"\"";
    STARTUPINFOW si{sizeof(si)};
    si.dwFlags = STARTF_USESHOWWINDOW;
    si.wShowWindow = SW_HIDE;
    PROCESS_INFORMATION pi{};
    if (!CreateProcessW(nullptr, cmd.data(), nullptr, nullptr, FALSE, CREATE_NO_WINDOW, nullptr, nullptr, &si, &pi)) {
        return false;
    }
    bool ok = true;
    if (wait) {
        const DWORD res = WaitForSingleObject(pi.hProcess, 45000);
        DWORD exitCode = 1;
        ok = res == WAIT_OBJECT_0 && GetExitCodeProcess(pi.hProcess, &exitCode) && exitCode == 0;
    }
    CloseHandle(pi.hThread);
    CloseHandle(pi.hProcess);
    return ok;
}

bool writeUtf8BomFile(const fs::path& filePath, const wstring& content) {
    std::ofstream out(filePath, std::ios::binary | std::ios::trunc);
    if (!out) return false;
    static constexpr unsigned char bom[3] = {0xEF, 0xBB, 0xBF};
    out.write(reinterpret_cast<const char*>(bom), 3);
    const string utf8 = wideToUtf8(content);
    out.write(utf8.data(), static_cast<std::streamsize>(utf8.size()));
    return out.good();
}

void startCheck() {
    if (busy.exchange(true)) return;
    cancelled.store(false);
    if (worker.joinable()) worker.join();
    enqueue(L"checking");
    worker = std::thread([] {
        string body;
        wstring error;
        if (!httpGet(releaseApiUrl, L"application/vnd.github+json", &body, nullptr, 0, false, error)) {
            if (!cancelled.load()) enqueue(L"error", L"check|" + error);
            busy.store(false);
            return;
        }
        ReleaseInfo info;
        if (!parseReleaseJson(body, info)) {
            enqueue(L"error", L"check|无法解析 GitHub 发布信息。");
            busy.store(false);
            return;
        }
        if (!validRepoUrl(info.htmlUrl, allowedRepoPrefix)) info.htmlUrl = fallbackReleaseUrl;
        const bool hasUpdate = isNewerVersion(info.tag, currentVersion);
        {
            std::lock_guard<std::mutex> lock(stateMutex);
            latestInfo = info;
            stagedExePath.clear();
            stagedSha256.clear();
        }
        wstring json = L"{";
        json += L"\"current\":\"" + jsonEscape(currentVersion) + L"\"";
        json += L",\"latest\":\"" + jsonEscape(info.tag) + L"\"";
        json += L",\"hasUpdate\":" + wstring(hasUpdate ? L"true" : L"false");
        json += L",\"title\":\"" + jsonEscape(info.title.empty() ? info.tag : info.title) + L"\"";
        json += L",\"url\":\"" + jsonEscape(info.htmlUrl) + L"\"";
        json += L",\"publishedAt\":\"" + jsonEscape(info.publishedAt) + L"\"";
        json += L",\"notes\":\"" + jsonEscape(info.notes) + L"\"";
        json += L",\"assetName\":\"" + jsonEscape(info.assetName) + L"\"";
        json += L",\"assetSize\":" + std::to_wstring(info.assetSize);
        json += L",\"canDownload\":" + wstring((!info.assetUrl.empty() && !info.sumsUrl.empty()) ? L"true" : L"false");
        json += L"}";
        enqueue(L"ready", json);
        busy.store(false);
    });
}

void startDownload() {
    ReleaseInfo info;
    {
        std::lock_guard<std::mutex> lock(stateMutex);
        info = latestInfo;
    }
    if (info.assetUrl.empty() || !validRepoUrl(info.assetUrl, allowedDownloadPrefix)) {
        enqueue(L"error", L"download|未找到可下载的 Windows 更新文件，请打开发布页手动下载。");
        return;
    }
    if (busy.exchange(true)) return;
    cancelled.store(false);
    if (worker.joinable()) worker.join();
    enqueue(L"progress", L"0|0|" + std::to_wstring(info.assetSize));
    worker = std::thread([info] {
        wchar_t tempBuf[MAX_PATH]{};
        if (!GetTempPathW(static_cast<DWORD>(std::size(tempBuf)), tempBuf)) {
            enqueue(L"error", L"download|无法访问系统临时目录。");
            busy.store(false);
            return;
        }
        std::error_code ec;
        const fs::path baseDir = fs::path(tempBuf) / L"MacDeckUpdate";
        fs::remove_all(baseDir, ec);
        fs::create_directories(baseDir, ec);
        wstring safeName = fs::path(info.assetName).filename().wstring();
        if (safeName.empty() || safeName == L"." || safeName == L"..") safeName = L"MacDeck.exe";
        const fs::path downloadFile = info.assetIsZip ? (baseDir / L"package.zip") : (baseDir / safeName);

        wstring error;
        if (!httpGet(info.assetUrl, L"application/octet-stream", nullptr, &downloadFile, info.assetSize, true, error)) {
            fs::remove_all(baseDir, ec);
            if (cancelled.load()) enqueue(L"cancelled");
            else enqueue(L"error", L"download|" + error);
            busy.store(false);
            return;
        }

        enqueue(L"verifying");
        std::map<wstring, wstring> expectedSums;
        if (info.sumsUrl.empty() || !validRepoUrl(info.sumsUrl, allowedDownloadPrefix)) {
            fs::remove_all(baseDir, ec);
            enqueue(L"error", L"verify|此版本缺少 SHA256SUMS.txt 校验清单，请通过发布页手动下载。");
            busy.store(false);
            return;
        }
        {
            string sumsBody;
            wstring sumsErr;
            if (!httpGet(info.sumsUrl, L"text/plain", &sumsBody, nullptr, 0, false, sumsErr)) {
                fs::remove_all(baseDir, ec);
                if (cancelled.load()) enqueue(L"cancelled");
                else enqueue(L"error", L"verify|无法获取 SHA-256 校验清单：" + sumsErr);
                busy.store(false);
                return;
            }
            expectedSums = parseSha256Sums(sumsBody);
        }

        bool verifiedHash = false;
        fs::path foundExe;
        if (info.assetIsZip) {
            const wstring zipHash = sha256File(downloadFile);
            if (zipHash.empty()) {
                fs::remove_all(baseDir, ec);
                enqueue(L"error", L"verify|无法计算更新包 SHA-256 校验值。");
                busy.store(false);
                return;
            }
            wstring lowerZip = info.assetName;
            std::transform(lowerZip.begin(), lowerZip.end(), lowerZip.begin(), towlower);
            if (auto it = expectedSums.find(lowerZip); it != expectedSums.end()) {
                if (it->second != zipHash) {
                    fs::remove_all(baseDir, ec);
                    enqueue(L"error", L"verify|更新包 SHA-256 校验不匹配，已中止安装。");
                    busy.store(false);
                    return;
                }
                verifiedHash = true;
            }

            const fs::path extractDir = baseDir / L"extract";
            fs::create_directories(extractDir, ec);
            const fs::path unzipPs1 = baseDir / L"extract.ps1";
            const wstring unzipScript =
                L"$ErrorActionPreference='Stop'\r\n"
                L"Expand-Archive -LiteralPath '" + escapePsSingle(downloadFile.wstring()) +
                L"' -DestinationPath '" + escapePsSingle(extractDir.wstring()) + L"' -Force\r\n";
            if (!writeUtf8BomFile(unzipPs1, unzipScript) || !runHiddenPowerShell(unzipPs1.wstring(), true)) {
                fs::remove_all(baseDir, ec);
                enqueue(L"error", L"verify|解压更新包失败，请重试或从发布页手动下载。");
                busy.store(false);
                return;
            }

            for (const auto& entry : fs::recursive_directory_iterator(extractDir, ec)) {
                if (!entry.is_regular_file()) continue;
                wstring ext = entry.path().extension().wstring();
                std::transform(ext.begin(), ext.end(), ext.begin(), towlower);
                if (ext == L".exe") {
                    foundExe = entry.path();
                    break;
                }
            }
        } else {
            foundExe = downloadFile;
        }

        if (foundExe.empty() || !isValidPeExe(foundExe)) {
            fs::remove_all(baseDir, ec);
            enqueue(L"error", L"verify|下载的文件不是有效的 Windows 可执行文件。");
            busy.store(false);
            return;
        }

        const wstring exeHash = sha256File(foundExe);
        if (exeHash.empty()) {
            fs::remove_all(baseDir, ec);
            enqueue(L"error", L"verify|无法计算新版本程序 SHA-256 校验值。");
            busy.store(false);
            return;
        }
        wstring lowerExe = foundExe.filename().wstring();
        std::transform(lowerExe.begin(), lowerExe.end(), lowerExe.begin(), towlower);
        if (auto it = expectedSums.find(lowerExe); it != expectedSums.end()) {
            if (it->second != exeHash) {
                fs::remove_all(baseDir, ec);
                enqueue(L"error", L"verify|新版本程序 SHA-256 校验未通过，已中止安装。");
                busy.store(false);
                return;
            }
            verifiedHash = true;
        }
        if (!verifiedHash) {
            fs::remove_all(baseDir, ec);
            enqueue(L"error", L"verify|校验清单中未找到此更新文件的哈希记录，已中止安装。");
            busy.store(false);
            return;
        }

        {
            std::lock_guard<std::mutex> lock(stateMutex);
            stagedExePath = foundExe.wstring();
            stagedDirPath = baseDir.wstring();
            stagedSha256 = exeHash;
        }
        enqueue(L"downloaded", exeHash + L"|" + foundExe.filename().wstring());
        busy.store(false);
    });
}

void launchSwapScript() {
    pendingApply = false;
    wstring staged, dir;
    {
        std::lock_guard<std::mutex> lock(stateMutex);
        staged = stagedExePath;
        dir = stagedDirPath;
    }
    if (staged.empty() || !fs::is_regular_file(staged)) return;
    wchar_t selfPath[MAX_PATH]{};
    const DWORD len = GetModuleFileNameW(nullptr, selfPath, static_cast<DWORD>(std::size(selfPath)));
    if (len == 0 || len >= std::size(selfPath)) return;

    const fs::path currentExe(selfPath);
    const fs::path targetExe = currentExe;
    const fs::path backupExe = currentExe.wstring() + L".old";
    const fs::path applyPs1 = fs::path(dir) / L"apply-update.ps1";
    const DWORD pid = GetCurrentProcessId();

    const wstring script =
        L"$ErrorActionPreference='Stop'\r\n"
        L"try { Wait-Process -Id " + std::to_wstring(pid) + L" -Timeout 20 -ErrorAction SilentlyContinue } catch {}\r\n"
        L"Start-Sleep -Milliseconds 350\r\n"
        L"$staged = '" + escapePsSingle(staged) + L"'\r\n"
        L"$target = '" + escapePsSingle(targetExe.wstring()) + L"'\r\n"
        L"$backup = '" + escapePsSingle(backupExe.wstring()) + L"'\r\n"
        L"$dir = '" + escapePsSingle(dir) + L"'\r\n"
        L"for ($i = 0; $i -lt 15; $i++) {\r\n"
        L"  try {\r\n"
        L"    if (Test-Path -LiteralPath $backup) { Remove-Item -LiteralPath $backup -Force -ErrorAction SilentlyContinue }\r\n"
        L"    Move-Item -LiteralPath $target -Destination $backup -Force\r\n"
        L"    Move-Item -LiteralPath $staged -Destination $target -Force\r\n"
        L"    Remove-Item -LiteralPath $backup -Force -ErrorAction SilentlyContinue\r\n"
        L"    Start-Process -FilePath $target\r\n"
        L"    Remove-Item -LiteralPath $dir -Recurse -Force -ErrorAction SilentlyContinue\r\n"
        L"    exit 0\r\n"
        L"  } catch {\r\n"
        L"    if (-not (Test-Path -LiteralPath $target) -and (Test-Path -LiteralPath $backup)) {\r\n"
        L"      Move-Item -LiteralPath $backup -Destination $target -Force -ErrorAction SilentlyContinue\r\n"
        L"    }\r\n"
        L"    Start-Sleep -Milliseconds 350\r\n"
        L"  }\r\n"
        L"}\r\n";

    if (writeUtf8BomFile(applyPs1, script)) {
        runHiddenPowerShell(applyPs1.wstring(), false);
    }
}

void openReleasePage() {
    wstring url;
    {
        std::lock_guard<std::mutex> lock(stateMutex);
        url = latestInfo.htmlUrl;
    }
    if (!validRepoUrl(url, allowedRepoPrefix)) url = fallbackReleaseUrl;
    ShellExecuteW(nullptr, L"open", url.c_str(), nullptr, nullptr, SW_SHOWNORMAL);
}

void receive(const wstring& message) {
    const wstring action = message.substr(7);
    if (action == L"check") {
        startCheck();
    } else if (action == L"download") {
        startDownload();
    } else if (action == L"cancel") {
        cancelled.store(true);
        abortActiveRequest();
    } else if (action == L"open") {
        openReleasePage();
    } else if (action == L"apply") {
        bool ready = false;
        {
            std::lock_guard<std::mutex> lock(stateMutex);
            ready = !stagedExePath.empty() && fs::is_regular_file(stagedExePath);
        }
        if (ready && !busy.load()) {
            pendingApply = true;
            PostMessageW(window, WM_CLOSE, 0, 0);
        } else {
            enqueue(L"error", L"apply|请先完成更新包下载与校验。");
        }
    }
}

void shutdown() {
    shuttingDown.store(true);
    cancelled.store(true);
    abortActiveRequest();
    if (worker.joinable()) worker.join();
}
} // namespace updater
