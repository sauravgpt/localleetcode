# C++ Setup Guide

This guide will help you install a C++ compiler (g++) on your system to use with the LeetCode Local Extension.

## Windows

### Installation Steps

**Option A: Using MinGW-w64 (Recommended)**

1. **Download MinGW-w64**
   - Visit [WinLibs](https://winlibs.com/) or [MSYS2](https://www.msys2.org/)
   - For WinLibs: Download the latest GCC release (e.g., "GCC 13.x.x + MinGW-w64 x.x.x (UCRT)")
   - For MSYS2: Download the installer

2. **Install MinGW-w64**
   
   **WinLibs Method:**
   - Extract the downloaded archive to a location like `C:\mingw64`
   - Note the path to the `bin` folder (e.g., `C:\mingw64\bin`)

   **MSYS2 Method:**
   - Run the installer and follow the wizard
   - After installation, open MSYS2 terminal
   - Update packages: `pacman -Syu`
   - Install GCC: `pacman -S mingw-w64-x86_64-gcc`

3. **Add to PATH**
   - Search for "Environment Variables" in Start menu
   - Click "Environment Variables"
   - Under "System variables", find "Path" and click "Edit"
   - Click "New" and add the bin directory:
     - WinLibs: `C:\mingw64\bin`
     - MSYS2: `C:\msys64\mingw64\bin`
   - Click "OK" to save

4. **Verify Installation**
   - Open a new Command Prompt (important: must be new)
   - Run: `g++ --version`
   - You should see GCC version information

**Option B: Using Visual Studio Build Tools**

1. **Download Visual Studio Build Tools**
   - Visit [Visual Studio Downloads](https://visualstudio.microsoft.com/downloads/)
   - Download "Build Tools for Visual Studio"

2. **Install C++ Build Tools**
   - Run the installer
   - Select "Desktop development with C++"
   - Complete the installation

3. **Verify Installation**
   - Open "Developer Command Prompt for VS"
   - Run: `cl` (Microsoft C++ compiler)
   - Note: This uses `cl` instead of `g++`, which may not work with this extension

### Troubleshooting

- If `g++ --version` doesn't work, ensure you opened a new Command Prompt after adding to PATH
- Verify PATH: `echo %PATH%` and look for your MinGW bin directory
- Try restarting your computer if commands still don't work

## macOS

### Installation Steps

1. **Check if g++ is Already Installed**
   - Open Terminal
   - Run: `g++ --version`
   - If you see version information, g++ is already installed!

2. **Install Xcode Command Line Tools (if needed)**
   - Open Terminal
   - Run: `xcode-select --install`
   - A dialog will appear, click "Install"
   - Wait for installation to complete (may take several minutes)

3. **Verify Installation**
   - Open Terminal (or restart it)
   - Run: `g++ --version`
   - You should see Apple clang version information
   - Note: On macOS, `g++` is typically an alias for `clang++`

### Alternative: Install GCC via Homebrew

If you want the actual GCC compiler:

1. **Install Homebrew** (if not already installed)
   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```

2. **Install GCC**
   ```bash
   brew install gcc
   ```

3. **Use GCC**
   - The actual GCC will be installed as `g++-13` (or similar version number)
   - You can create an alias or use the versioned command

### Troubleshooting

- If Xcode Command Line Tools installation fails, try installing full Xcode from the App Store
- Verify installation: `xcode-select -p` should show the tools path
- If `g++` command not found, reinstall Command Line Tools

## Linux

### Installation Steps

**Ubuntu/Debian:**

1. **Update Package List**
   ```bash
   sudo apt update
   ```

2. **Install Build Essential**
   ```bash
   sudo apt install build-essential
   ```
   This installs g++, gcc, make, and other development tools

3. **Verify Installation**
   ```bash
   g++ --version
   ```

**Fedora/RHEL/CentOS:**

1. **Install Development Tools**
   ```bash
   sudo dnf groupinstall "Development Tools"
   ```
   Or install just GCC:
   ```bash
   sudo dnf install gcc-c++
   ```
   (For older versions, use `yum` instead of `dnf`)

2. **Verify Installation**
   ```bash
   g++ --version
   ```

**Arch Linux:**

1. **Install Base Development Package**
   ```bash
   sudo pacman -S base-devel
   ```
   Or install just GCC:
   ```bash
   sudo pacman -S gcc
   ```

2. **Verify Installation**
   ```bash
   g++ --version
   ```

### Troubleshooting

- If `g++` is not found, ensure the package installation completed successfully
- Check if gcc is installed: `gcc --version`
- Try reinstalling: `sudo apt install --reinstall build-essential` (Ubuntu/Debian)

## Verification Steps

After installation on any platform, verify C++ compiler is working correctly:

1. **Check g++ Version**
   ```bash
   g++ --version
   ```
   Expected output: GCC version information or Apple clang version (macOS)

2. **Test C++ Compilation**
   Create a test file `hello.cpp`:
   ```cpp
   #include <iostream>
   
   int main() {
       std::cout << "Hello, C++!" << std::endl;
       return 0;
   }
   ```
   
   Compile and run:
   ```bash
   g++ hello.cpp -o hello
   ./hello
   # On Windows: hello.exe
   ```
   Expected output: `Hello, C++!`

3. **Test C++17 Support**
   ```bash
   g++ -std=c++17 hello.cpp -o hello
   ```
   Should compile without errors

## Next Steps

Once C++ compiler is installed and verified:
1. Restart VS Code
2. The LeetCode Local Extension should now detect C++
3. You can start solving problems in C++!

## Additional Resources

- [GCC Documentation](https://gcc.gnu.org/onlinedocs/)
- [MinGW-w64 Project](https://www.mingw-w64.org/)
- [MSYS2 Documentation](https://www.msys2.org/)
- [Xcode Command Line Tools](https://developer.apple.com/xcode/features/)

## Common Issues

### Windows: "g++ is not recognized"
- Ensure MinGW bin directory is in PATH
- Open a new Command Prompt after changing PATH
- Restart computer if necessary

### macOS: "xcrun: error: invalid active developer path"
- Run: `xcode-select --install`
- Accept the license: `sudo xcodebuild -license accept`

### Linux: "g++: command not found"
- Install build-essential or development tools package
- Verify installation: `which g++`

If you continue to experience issues, please refer to your operating system's documentation for installing development tools.
