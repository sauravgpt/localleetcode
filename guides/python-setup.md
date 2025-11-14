# Python Setup Guide

This guide will help you install Python on your system to use with the LeetCode Local Extension.

## Windows

### Installation Steps

1. **Download Python**
   - Visit [python.org/downloads](https://www.python.org/downloads/)
   - Download the latest Python 3.x installer for Windows
   - Choose the "Windows installer (64-bit)" for most systems

2. **Run the Installer**
   - Double-click the downloaded installer
   - **Important**: Check the box "Add Python to PATH" at the bottom
   - Click "Install Now"
   - Wait for installation to complete

3. **Verify Installation**
   - Open Command Prompt (search for "cmd" in Start menu)
   - Run: `python --version`
   - You should see output like: `Python 3.x.x`
   - Also verify pip: `pip --version`

### Troubleshooting

- If `python --version` doesn't work, try `python3 --version`
- If neither works, you may need to add Python to PATH manually:
  1. Search for "Environment Variables" in Start menu
  2. Click "Environment Variables"
  3. Under "System variables", find "Path" and click "Edit"
  4. Add the Python installation directory (usually `C:\Users\YourName\AppData\Local\Programs\Python\Python3x`)

## macOS

### Installation Steps

1. **Check if Python is Already Installed**
   - Open Terminal (Applications > Utilities > Terminal)
   - Run: `python3 --version`
   - If you see a version number, Python is already installed!

2. **Install Python (if needed)**

   **Option A: Using Homebrew (Recommended)**
   - Install Homebrew if you don't have it: `/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"`
   - Install Python: `brew install python`

   **Option B: Official Installer**
   - Visit [python.org/downloads](https://www.python.org/downloads/)
   - Download the latest Python 3.x installer for macOS
   - Open the downloaded .pkg file and follow the installation wizard

3. **Verify Installation**
   - Open Terminal
   - Run: `python3 --version`
   - You should see output like: `Python 3.x.x`
   - Also verify pip: `pip3 --version`

### Troubleshooting

- macOS comes with Python 2.7 pre-installed, but you need Python 3.x
- Always use `python3` and `pip3` commands on macOS
- If commands don't work, restart Terminal after installation

## Linux

### Installation Steps

**Ubuntu/Debian:**

1. **Update Package List**
   ```bash
   sudo apt update
   ```

2. **Install Python**
   ```bash
   sudo apt install python3 python3-pip
   ```

3. **Verify Installation**
   ```bash
   python3 --version
   pip3 --version
   ```

**Fedora/RHEL/CentOS:**

1. **Install Python**
   ```bash
   sudo dnf install python3 python3-pip
   ```
   (For older versions, use `yum` instead of `dnf`)

2. **Verify Installation**
   ```bash
   python3 --version
   pip3 --version
   ```

**Arch Linux:**

1. **Install Python**
   ```bash
   sudo pacman -S python python-pip
   ```

2. **Verify Installation**
   ```bash
   python --version
   pip --version
   ```

### Troubleshooting

- Most Linux distributions come with Python 3 pre-installed
- If `python3` command doesn't work, check if it's installed: `which python3`
- You may need to create a symlink: `sudo ln -s /usr/bin/python3 /usr/bin/python`

## Verification Steps

After installation on any platform, verify Python is working correctly:

1. **Check Python Version**
   ```bash
   python --version
   # or
   python3 --version
   ```
   Expected output: `Python 3.x.x` (where x is any number)

2. **Test Python Interpreter**
   ```bash
   python -c "print('Hello, Python!')"
   # or
   python3 -c "print('Hello, Python!')"
   ```
   Expected output: `Hello, Python!`

3. **Verify pip (Package Manager)**
   ```bash
   pip --version
   # or
   pip3 --version
   ```
   Expected output: `pip x.x.x from ...`

## Next Steps

Once Python is installed and verified:
1. Restart VS Code
2. The LeetCode Local Extension should now detect Python
3. You can start solving problems in Python!

If you continue to experience issues, please check the [Python documentation](https://docs.python.org/3/using/index.html) for more detailed installation instructions.
