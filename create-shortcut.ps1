$WshShell = New-Object -ComObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut("$env:USERPROFILE\Desktop\Weather App.lnk")
$Shortcut.TargetPath = "C:\Users\ASUS\weather-app\start-app.bat"
$Shortcut.WorkingDirectory = "C:\Users\ASUS\weather-app"
$Shortcut.Description = "Weather App - Beautiful Weather Forecast"
$Shortcut.Save()
