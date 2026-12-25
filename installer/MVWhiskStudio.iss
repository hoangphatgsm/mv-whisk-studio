; MV Whisk Studio - bo cai per-user (khong can quyen admin)
; Build: ISCC /DAppVersion=1.0.3 /DPayloadDir=<payload> /DOutputDir=<dist> MVWhiskStudio.iss
#ifndef AppVersion
  #define AppVersion "1.0.3"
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
  Excludes: ".export-jobs\*,backups\*,update.log"

[Icons]
Name: "{group}\{#AppName}"; Filename: "{app}\{#AppExeName}"; WorkingDir: "{app}"; Comment: "Mo MV Whisk Studio"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExeName}"; WorkingDir: "{app}"; Tasks: desktopicon; Comment: "Mo MV Whisk Studio"

[Run]
Filename: "{app}\{#AppExeName}"; Description: "Mo MV Whisk Studio ngay"; Flags: postinstall nowait skipifsilent shellexec

[Code]
function PrepareToInstall(var NeedsRestart: Boolean): String;
var
  ResultCode: Integer;
  Cmd: String;
begin
  Result := '';
  { Dong server local cu (cua so title MV Whisk Studio) va ffmpeg.exe chay tu thu muc app
    de khong khoa file khi cai de/nang cap. Khong dong tien trinh ngoai thu muc app. }
  Exec('taskkill.exe', '/F /FI "WINDOWTITLE eq MV Whisk Studio*"', '', SW_HIDE,
    ewWaitUntilTerminated, ResultCode);
  Cmd := '-NoProfile -ExecutionPolicy Bypass -Command "' +
    'Get-Process ffmpeg -ErrorAction SilentlyContinue | ' +
    'Where-Object { $_.Path -and $_.Path.StartsWith(''' + ExpandConstant('{app}') + ''') } | ' +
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
