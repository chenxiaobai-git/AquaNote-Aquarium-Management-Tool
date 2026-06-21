; AquaNote NSIS Custom Template for Tauri v1.5
; Overrides default NSIS template with custom branding and path selection

!include "MUI2.nsh"
!include "FileFunc.nsh"

; Constants
!define PRODUCT_NAME "AquaNote"
!define PRODUCT_VERSION "26.6.0"
!define PRODUCT_PUBLISHER "AquaNote Team"
!define PRODUCT_WEB_SITE "https://github.com/chenxiaobai-git/AquaNote-Aquarium-Management-Tool"

; MUI Settings
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "AquaNote 安装向导"
!define MUI_WELCOMEPAGE_TEXT "感谢您选择 AquaNote — 专业水族养护管理软件。$$\n$$\n本向导将引导您完成 AquaNote 的安装过程。$$\n$$\n点击『下一步』继续。"
!define MUI_FINISHPAGE_RUN "$INSTDIR\\AquaNote.exe"
!define MUI_FINISHPAGE_RUN_TEXT "安装完成后运行 AquaNote"
!define MUI_DIRECTORYPAGE_TEXT_TOP "选择 AquaNote 的安装位置。建议安装到用户目录以确保写入权限。"
!define MUI_DIRECTORYPAGE_TEXT_DESTINATION "目标文件夹"
!define MUI_INSTFILESPAGE_FINISHHEADER_TEXT "安装完成"
!define MUI_INSTFILESPAGE_FINISHHEADER_SUBTEXT "AquaNote 已成功安装到您的计算机。"
!define MUI_UNCONFIRMPAGE_TEXT_TOP "这将从您的计算机中移除 AquaNote。确定要继续吗？"
!define MUI_UNFINISHPAGE_TEXT "AquaNote 已成功卸载。"

; Pages
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

; Language
!insertmacro MUI_LANGUAGE "SimpChinese"
!insertmacro MUI_LANGUAGE "English"

; InstallDir
InstallDir "$LOCALAPPDATA\\${PRODUCT_NAME}"
InstallDirRegKey HKCU "Software\\${PRODUCT_NAME}" "InstallDir"

Name "${PRODUCT_NAME} v${PRODUCT_VERSION}"
BrandingText "${PRODUCT_NAME} v${PRODUCT_VERSION} - 水族养护科研级软件"
OutFile "${PRODUCT_NAME}_Setup_v${PRODUCT_VERSION}.exe"

RequestExecutionLevel user

Section "Install"
  SetOutPath "$INSTDIR"
  
  ; Extract all bundled files
  File /r "*.*"
  
  WriteUninstaller "$INSTDIR\\uninstall.exe"
  
  ; Write registry
  WriteRegStr HKCU "Software\\${PRODUCT_NAME}" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "Software\\${PRODUCT_NAME}" "Version" "${PRODUCT_VERSION}"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${PRODUCT_NAME}" "DisplayName" "${PRODUCT_NAME}"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${PRODUCT_NAME}" "UninstallString" "$INSTDIR\\uninstall.exe"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${PRODUCT_NAME}" "DisplayVersion" "${PRODUCT_VERSION}"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${PRODUCT_NAME}" "Publisher" "${PRODUCT_PUBLISHER}"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${PRODUCT_NAME}" "URLInfoAbout" "${PRODUCT_WEB_SITE}"
  
  ; Start Menu shortcuts
  CreateDirectory "$SMPROGRAMS\\${PRODUCT_NAME}"
  CreateShortcut "$SMPROGRAMS\\${PRODUCT_NAME}\\${PRODUCT_NAME}.lnk" "$INSTDIR\\${PRODUCT_NAME}.exe" "" "$INSTDIR\\${PRODUCT_NAME}.exe" 0
  CreateShortcut "$SMPROGRAMS\\${PRODUCT_NAME}\\卸载 ${PRODUCT_NAME}.lnk" "$INSTDIR\\uninstall.exe"
  
  ; Desktop shortcut (optional)
  CreateShortcut "$DESKTOP\\${PRODUCT_NAME}.lnk" "$INSTDIR\\${PRODUCT_NAME}.exe" "" "$INSTDIR\\${PRODUCT_NAME}.exe" 0
  
  ; Estimated size for Add/Remove Programs
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${PRODUCT_NAME}" "EstimatedSize" "$0"
SectionEnd

Section "Uninstall"
  Delete "$INSTDIR\\uninstall.exe"
  Delete "$INSTDIR\\*.*"
  RMDir /r "$INSTDIR"
  
  ; Remove shortcuts
  Delete "$SMPROGRAMS\\${PRODUCT_NAME}\\${PRODUCT_NAME}.lnk"
  Delete "$SMPROGRAMS\\${PRODUCT_NAME}\\卸载 ${PRODUCT_NAME}.lnk"
  RMDir "$SMPROGRAMS\\${PRODUCT_NAME}"
  Delete "$DESKTOP\\${PRODUCT_NAME}.lnk"
  
  ; Remove registry
  DeleteRegKey HKCU "Software\\${PRODUCT_NAME}"
  DeleteRegKey HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${PRODUCT_NAME}"
SectionEnd
