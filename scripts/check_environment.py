import shutil
import subprocess
import sys
from urllib.error import URLError
from urllib.request import urlopen


def command_version(command: list[str]) -> str:
    executable = command[0]

    # Windows uses npm.cmd instead of npm when called from Python.
    if sys.platform == "win32" and executable == "npm":
        executable = "npm.cmd"

    if shutil.which(executable) is None:
        return "NOT FOUND"

    try:
        result = subprocess.run(
            [executable, *command[1:]],
            capture_output=True,
            text=True,
            timeout=10,
            check=False,
        )

        output = (result.stdout or result.stderr).strip().splitlines()
        return output[0] if output else "Installed"

    except Exception as error:
        return f"ERROR: {error}"


print("LocalSupport AI Studio - Environment Check")
print("-" * 55)

print(f"Python: {sys.version.split()[0]}")
print(f"Node.js: {command_version(['node', '--version'])}")
print(f"npm: {command_version(['npm', '--version'])}")
print(f"Git: {command_version(['git', '--version'])}")
print(f"Ollama: {command_version(['ollama', '--version'])}")
print(f"PostgreSQL CLI: {command_version(['psql', '--version'])}")

try:
    with urlopen("http://localhost:11434/api/tags", timeout=3) as response:
        print(f"Ollama API: AVAILABLE ({response.status})")
except URLError:
    print("Ollama API: NOT AVAILABLE")

print("-" * 55)