# Java Setup Guide

This guide will help you install Java Development Kit (JDK) on your system to use with the LeetCode Local Extension.

## Windows

### Installation Steps

1. **Download JDK**
   - Visit [Oracle JDK Downloads](https://www.oracle.com/java/technologies/downloads/) or
   - Visit [OpenJDK](https://adoptium.net/) for a free, open-source alternative (recommended)
   - Download the latest JDK installer for Windows (x64)

2. **Run the Installer**
   - Double-click the downloaded installer
   - Follow the installation wizard
   - Note the installation directory (e.g., `C:\Program Files\Java\jdk-17`)
   - Complete the installation

3. **Set Environment Variables**
   - Search for "Environment Variables" in Start menu
   - Click "Environment Variables"
   - Under "System variables", click "New":
     - Variable name: `JAVA_HOME`
     - Variable value: Your JDK installation path (e.g., `C:\Program Files\Java\jdk-17`)
   - Find "Path" under "System variables", click "Edit"
   - Click "New" and add: `%JAVA_HOME%\bin`
   - Click "OK" to save all changes

4. **Verify Installation**
   - Open a new Command Prompt (important: must be new to load environment variables)
   - Run: `java --version`
   - Run: `javac --version`
   - Both should display version information

### Troubleshooting

- If commands don't work, ensure you opened a new Command Prompt after setting environment variables
- Verify `JAVA_HOME` is set correctly: `echo %JAVA_HOME%`
- Ensure `%JAVA_HOME%\bin` is in your PATH

## macOS

### Installation Steps

1. **Check if Java is Already Installed**
   - Open Terminal
   - Run: `java --version`
   - If you see a version number, Java is already installed!

2. **Install JDK (if needed)**

   **Option A: Using Homebrew (Recommended)**
   - Install Homebrew if you don't have it: `/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"`
   - Install OpenJDK: `brew install openjdk`
   - Create symlink: `sudo ln -sfn $(brew --prefix)/opt/openjdk/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk.jdk`

   **Option B: Official Installer**
   - Visit [Oracle JDK Downloads](https://www.oracle.com/java/technologies/downloads/) or [Adoptium](https://adoptium.net/)
   - Download the latest JDK installer for macOS
   - Open the downloaded .dmg file and follow the installation wizard

3. **Set JAVA_HOME (if needed)**
   - Add to your shell profile (`~/.zshrc` or `~/.bash_profile`):
     ```bash
     export JAVA_HOME=$(/usr/libexec/java_home)
     export PATH=$JAVA_HOME/bin:$PATH
     ```
   - Reload your profile: `source ~/.zshrc` (or `source ~/.bash_profile`)

4. **Verify Installation**
   - Open Terminal (or restart it)
   - Run: `java --version`
   - Run: `javac --version`
   - Both should display version information

### Troubleshooting

- If commands don't work after Homebrew installation, ensure the symlink was created
- Check JAVA_HOME: `echo $JAVA_HOME`
- List installed JDKs: `/usr/libexec/java_home -V`
- Restart Terminal after making changes to shell profile

## Linux

### Installation Steps

**Ubuntu/Debian:**

1. **Update Package List**
   ```bash
   sudo apt update
   ```

2. **Install OpenJDK**
   ```bash
   sudo apt install default-jdk
   ```
   Or for a specific version:
   ```bash
   sudo apt install openjdk-17-jdk
   ```

3. **Verify Installation**
   ```bash
   java --version
   javac --version
   ```

4. **Set JAVA_HOME (if needed)**
   - Find Java installation: `update-alternatives --list java`
   - Add to `~/.bashrc` or `~/.zshrc`:
     ```bash
     export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
     export PATH=$JAVA_HOME/bin:$PATH
     ```
   - Reload: `source ~/.bashrc`

**Fedora/RHEL/CentOS:**

1. **Install OpenJDK**
   ```bash
   sudo dnf install java-17-openjdk java-17-openjdk-devel
   ```
   (For older versions, use `yum` instead of `dnf`)

2. **Verify Installation**
   ```bash
   java --version
   javac --version
   ```

3. **Set JAVA_HOME (if needed)**
   - Add to `~/.bashrc`:
     ```bash
     export JAVA_HOME=/usr/lib/jvm/java-17-openjdk
     export PATH=$JAVA_HOME/bin:$PATH
     ```
   - Reload: `source ~/.bashrc`

**Arch Linux:**

1. **Install OpenJDK**
   ```bash
   sudo pacman -S jdk-openjdk
   ```

2. **Verify Installation**
   ```bash
   java --version
   javac --version
   ```

### Troubleshooting

- If multiple Java versions are installed, use `update-alternatives --config java` (Debian/Ubuntu) to select default
- Ensure both `java` and `javac` are available
- Check JAVA_HOME: `echo $JAVA_HOME`

## Verification Steps

After installation on any platform, verify Java is working correctly:

1. **Check Java Runtime Version**
   ```bash
   java --version
   ```
   Expected output: `openjdk 17.x.x` or similar

2. **Check Java Compiler Version**
   ```bash
   javac --version
   ```
   Expected output: `javac 17.x.x` or similar

3. **Test Java Compilation and Execution**
   Create a test file `Hello.java`:
   ```java
   public class Hello {
       public static void main(String[] args) {
           System.out.println("Hello, Java!");
       }
   }
   ```
   
   Compile and run:
   ```bash
   javac Hello.java
   java Hello
   ```
   Expected output: `Hello, Java!`

4. **Verify JAVA_HOME (Optional but Recommended)**
   ```bash
   # Windows
   echo %JAVA_HOME%
   
   # macOS/Linux
   echo $JAVA_HOME
   ```
   Should display your JDK installation path

## Next Steps

Once Java is installed and verified:
1. Restart VS Code
2. The LeetCode Local Extension should now detect Java
3. You can start solving problems in Java!

## Additional Resources

- [Oracle JDK Documentation](https://docs.oracle.com/en/java/javase/)
- [OpenJDK Installation Guide](https://openjdk.org/install/)
- [Adoptium (Eclipse Temurin)](https://adoptium.net/)

If you continue to experience issues, please refer to the official Java documentation for your operating system.
