; MV Whisk Studio - bo cai per-user (khong can quyen admin)
; Build: ISCC /DAppVersion=1.0.5 /DPayloadDir=<payload> /DOutputDir=<dist> MVWhiskStudio.iss
#ifndef AppVersion
  #define AppVersion "1.0.5"
#endif
#ifndef PayloadDir
  #define PayloadDir "..\build\payload"
#endif
#ifndef OutputDir
  #define OutputDir "..\dist"
#endif

#define AppName "MV Whisk Studio"
#define AppPublisher "MV Whisk Studio"
#define AppExeName "Mo-Tool.bat"
#define PowerShellExe "{sys}\WindowsPowerShell\v1.0\powershell.exe"

[Setup]
AppId={{6000B811-322D-4C87-8F80-5559BDB5FEA0}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} v{#AppVersion}
AppPublisher={#AppPublisher}
DefaultDirName={localappdata}\Programs\MV Whisk Studio
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
OutputDir={#OutputDir}
OutputBaseFilename=MV-Whisk-Studio-Setup
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
UninstallDisplayName={#AppName} v{#AppVersion}
CloseApplications=force
RestartApplications=no

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Tao shortcut ngoai Desktop"; GroupDescription: "Shortcut:"; Flags: checkedonce

[Dirs]
; Du lieu nguoi dung nam NGOAI thu muc app: nang cap/go cai khong dung toi.
Name: "{userdocs}\MV Whisk Studio\Dự Án"; Flags: uninsneveruninstall
Name: "{app}\.export-jobs"; Flags: uninsneveruninstall
Name: "{app}\backups"; Flags: uninsneveruninstall

[Files]
Source: "{#PayloadDir}\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs ignoreversion; \
  Excludes: ".export-jobs\*,backups\*,update.log,server.log"

[Icons]
Name: "{group}\{#AppName}"; Filename: "{#PowerShellExe}"; Parameters: "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""{app}\server.ps1"""; WorkingDir: "{app}"; Comment: "Mo MV Whisk Studio (server chay an)"
Name: "{autodesktop}\{#AppName}"; Filename: "{#PowerShellExe}"; Parameters: "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""{app}\server.ps1"""; WorkingDir: "{app}"; Tasks: desktopicon; Comment: "Mo MV Whisk Studio (server chay an)"

[Run]
Filename: "{#PowerShellExe}"; Parameters: "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""{app}\server.ps1"""; WorkingDir: "{app}"; Description: "Mo MV Whisk Studio ngay"; Flags: postinstall nowait skipifsilent

[Code]
function PrepareToInstall(var NeedsRestart: Boolean): String;
var
  ResultCode: Integer;
  Cmd: String;
  AppDir: String;
begin
  Result := '';
  AppDir := ExpandConstant('{app}');
  { Dong server local cu (ke ca chay an, khong con window title) va
    ffmpeg.exe chay tu thu muc app de khong khoa file khi cai de.
    Chi dong tien trinh PowerShell co command line chua dung
    <app>\server.ps1, khong dong PowerShell khac cua nguoi dung. }
  Cmd := '-NoProfile -ExecutionPolicy Bypass -Command "' +
    'Get-CimInstance Win32_Process | Where-Object { ' +
    '$_.Name -eq ''powershell.exe'' -and $_.CommandLine -and ' +
    '$_.CommandLine.Contains(''' + AppDir + '\server.ps1'') } | ' +
    'ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; ' +
    'Get-Process ffmpeg -ErrorAction SilentlyContinue | ' +
    'Where-Object { $_.Path -and $_.Path.StartsWith(''' + AppDir + ''') } | ' +
    'Stop-Process -Force -ErrorAction SilentlyContinue"';
  Exec('powershell.exe', Cmd, '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
  Sleep(600);
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
var
  Answer: Integer;
  DataDir: String;
begin
  if CurUninstallStep = usUninstall then
  begin
    DataDir := ExpandConstant('{userdocs}\MV Whisk Studio');
    Answer := MsgBox(
      'Giu lai thu muc du an cua ban?' + #13#10 + #13#10 +
      DataDir + #13#10 + #13#10 +
      'Yes (mac dinh): chi go chuong trinh, giu nguyen du an de cai lai dung tiep.' + #13#10 +
      'No: xoa luon thu muc du an tren. Khong khoi phuc duoc.',
      mbConfirmation, MB_YESNO or MB_DEFBUTTON1);
    if Answer = IDNO then
    begin
      DelTree(DataDir, True, True, True);
      DelTree(ExpandConstant('{app}\.export-jobs'), True, True, True);
      DelTree(ExpandConstant('{app}\backups'), True, True, True);
      DeleteFile(ExpandConstant('{app}\update.log'));
    end;
  end;
end;
