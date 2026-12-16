"""Build the standalone x64 Windows desktop using the Visual C++ Build Tools."""
from pathlib import Path
import hashlib
import io
import os
import shutil
import subprocess
import tempfile
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
WORK = Path(tempfile.gettempdir()) / "MacTrainingBuild"
SDK = WORK / "sdk"
VERSION = "1.0.3537.50"
DIGEST = "5ea526bbd728adda0da4d31219267e96460494a427e4894c4e09d9f320f4b9aa"
TYPES = {
    ".js": "text/javascript; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".png": "image/png",
    ".pdf": "application/pdf",
    ".bin": "application/octet-stream",
}
OUTPUT = ROOT / "MacDeck.exe"


def prepare_sdk():
    native = SDK / "build/native"
    if not (native / "include/WebView2.h").is_file():
        url = f"https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/{VERSION}/microsoft.web.webview2.{VERSION}.nupkg"
        with urllib.request.urlopen(url, timeout=50) as response:
            package = response.read()
        if hashlib.sha256(package).hexdigest() != DIGEST:
            raise RuntimeError("Unexpected WebView2 SDK checksum")
        with zipfile.ZipFile(io.BytesIO(package)) as archive:
            archive.extractall(SDK)
    return native


def make_resources(build):
    shutil.copyfile(ROOT / "host/app.ico", build / "app.ico")
    rc = ['101 ICON "app.ico"', r"""
1 VERSIONINFO
 FILEVERSION 15,0,0,0
 PRODUCTVERSION 15,0,0,0
 FILEOS 0x40004
 FILETYPE 0x1
BEGIN
  BLOCK "StringFileInfo"
  BEGIN
    BLOCK "080404B0"
    BEGIN
      VALUE "FileDescription", "MacDeck"
      VALUE "FileVersion", "15.0.0"
      VALUE "ProductName", "MacDeck"
      VALUE "ProductVersion", "15.0.0"
      VALUE "OriginalFilename", "MacDeck.exe"
    END
  END
  BLOCK "VarFileInfo"
  BEGIN
    VALUE "Translation", 0x0804, 1200
  END
END
"""]
    table = []
    source = ROOT / "src"
    for file in sorted(source.rglob("*")):
        if not file.is_file() or file.suffix not in TYPES:
            continue
        name = file.relative_to(source).as_posix()
        number = 1000 + len(table)
        target = build / f"asset{number}.bin"
        if name == "license.txt":
            parts = [file, SDK / "LICENSE.txt", SDK / "NOTICE.txt"]
            target.write_bytes(b"\n\n".join(f.read_bytes() for f in parts))
        else:
            shutil.copyfile(file, target)
        rc.append(f'{number} RCDATA "{target.name}"')
        table.append(f'{{L"/{name}", {number}, L"{TYPES[file.suffix]}"}},')
    (build / "assets.inc").write_text("\n".join(table), encoding="utf-8")
    (build / "resources.rc").write_text("\n".join(rc)+"\n", encoding="utf-16")
    return len(table)


def newest(folder):
    return max((p for p in folder.iterdir() if p.name[0].isdigit() and p.is_dir()),
               key=lambda p: tuple(map(int, p.name.split("."))))


def compile_app(build):
    native = prepare_sdk()
    count = make_resources(build)
    programs = Path(os.environ["ProgramFiles(x86)"])
    vswhere = programs / "Microsoft Visual Studio/Installer/vswhere.exe"
    installation = subprocess.check_output(
        [vswhere, "-utf8", "-latest", "-products", "*", "-requires",
         "Microsoft.VisualStudio.Component.VC.Tools.x86.x64", "-property", "installationPath"],
        encoding="utf-8").strip()
    tools = newest(Path(installation) / "VC/Tools/MSVC")
    kit = programs / "Windows Kits/10"
    version = newest(kit / "Lib").name
    compiler = tools / "bin/Hostx64/x64"
    included = [tools / "include", native / "include", build]
    included.extend(kit / "Include" / version / part for part in ["ucrt", "shared", "um", "winrt"])
    libraries = [tools / "lib/x64", native / "x64"]
    libraries.extend(kit / "Lib" / version / part / "x64" for part in ["um", "ucrt"])
    env = os.environ.copy()
    env["INCLUDE"] = os.pathsep.join(map(str, included))
    env["LIB"] = os.pathsep.join(map(str, libraries))
    env["PATH"] = str(compiler) + os.pathsep + env["PATH"]
    subprocess.run([kit / "bin" / version / "x64/rc.exe", "/nologo", "resources.rc"],
                   check=True, cwd=build, env=env)
    cmd = [compiler / "cl.exe", "/nologo", "/std:c++17", "/O2", "/utf-8", "/MT", "/EHsc",
           "/DUNICODE", "/D_UNICODE", ROOT / "host/main.cpp", "resources.res",
           "/Fe:Practice.exe", "/link", "/SUBSYSTEM:WINDOWS", "/OPT:REF", "/OPT:ICF",
           "WebView2LoaderStatic.lib", "user32.lib", "gdi32.lib", "ole32.lib", "shell32.lib",
           "shlwapi.lib", "crypt32.lib", "advapi32.lib", "version.lib", "oleaut32.lib", "uuid.lib", "winhttp.lib",
           "ws2_32.lib", "iphlpapi.lib", "dnsapi.lib"]
    subprocess.run(cmd, check=True, cwd=build, env=env)
    with tempfile.NamedTemporaryFile(dir=ROOT, suffix=".tmp", delete=False) as target:
        staging = Path(target.name)
        with (build / "Practice.exe").open("rb") as source:
            shutil.copyfileobj(source, target)
    try:
        os.replace(staging, OUTPUT)
    finally:
        staging.unlink(missing_ok=True)
    print(f"{count} embedded files, {OUTPUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    WORK.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=WORK) as folder:
        compile_app(Path(folder))
