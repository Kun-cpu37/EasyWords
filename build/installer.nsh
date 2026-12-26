; 易背单词 安装包定制脚本（electron-builder NSIS include，需保存为带 BOM 的 UTF-8）
;
; 1) 首次安装：默认安装位置为 D:\易背单词；没有 D 盘则 F:\易背单词；
;    两者都没有时，依次找 E、G、H ... Z 盘；只有系统盘时才退回 electron-builder 的默认位置。
;    （electron-builder 原默认位置在 C 盘 的 AppData\Local\Programs，这里改掉）
; 2) 首次安装 / 已是“仅当前用户”安装时，不再弹出“为哪位用户安装”的选择页，直接进入安装位置页。
;    只有以前选过“所有用户”安装时，才显示该选择页。
; 3) 安装位置页由本脚本提供（没有 electron-builder 自动追加英文文件夹名的行为）。
;    如果在页面里只选了某个盘符（例如 D:\），开始安装前会自动改成该盘下的“易背单词”文件夹。

!macro preInit
  ReadRegStr $R8 HKCU "${INSTALL_REGISTRY_KEY}" InstallLocation
  ${If} $R8 == ""
    ReadRegStr $R8 HKLM "${INSTALL_REGISTRY_KEY}" InstallLocation
    ${If} $R8 == ""
      StrCpy $R8 ""
      ${If} ${FileExists} "D:\*"
        StrCpy $R8 "D:\"
      ${ElseIf} ${FileExists} "F:\*"
        StrCpy $R8 "F:\"
      ${Else}
        StrCpy $R5 69
        ${Do}
          IntFmt $R6 "%c" $R5
          ${If} ${FileExists} "$R6:\*"
            StrCpy $R8 "$R6:\"
            ${ExitDo}
          ${EndIf}
          IntOp $R5 $R5 + 1
        ${LoopWhile} $R5 <= 90
      ${EndIf}
      ${If} $R8 != ""
        WriteRegStr HKCU "${INSTALL_REGISTRY_KEY}" InstallLocation "$R8${PRODUCT_FILENAME}"
      ${EndIf}
    ${EndIf}
  ${EndIf}
!macroend

!macro customInstallMode
  ReadRegStr $R8 HKLM "${INSTALL_REGISTRY_KEY}" InstallLocation
  ${If} $R8 == ""
    StrCpy $isForceCurrentInstall "1"
  ${EndIf}
!macroend

!macro customPageAfterChangeDir
  !insertmacro MUI_PAGE_DIRECTORY
  !define MUI_PAGE_CUSTOMFUNCTION_PRE yibeiInstFilesPre
!macroend

; 开始安装前：如果安装位置只是一个盘符（如 D: 或 D:\），改为该盘下的“易背单词”文件夹
; （放在 customHeader 里定义，保证此时 LogicLib 等头文件已经加载）
!macro customHeader
  !ifndef BUILD_UNINSTALLER
  Function yibeiInstFilesPre
    StrLen $R7 $INSTDIR
    ${If} $R7 <= 2
      StrCpy $INSTDIR "$INSTDIR\${PRODUCT_FILENAME}"
    ${ElseIf} $R7 == 3
      StrCpy $INSTDIR "$INSTDIR${PRODUCT_FILENAME}"
    ${EndIf}
  FunctionEnd
  !endif
!macroend
