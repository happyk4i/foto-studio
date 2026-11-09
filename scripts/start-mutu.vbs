' Jalankan server situs + tunnel Cloudflare tanpa jendela hitam.
' Dipasang di folder Startup Windows supaya hidup otomatis saat login.
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = "C:\file adek\Hermes\Hermes Brain\foto studio"
sh.Run "node scripts\serve.mjs", 0, False
sh.Run """C:\Users\Pongo\.local\bin\cloudflared.exe"" tunnel run mutustudio", 0, False
