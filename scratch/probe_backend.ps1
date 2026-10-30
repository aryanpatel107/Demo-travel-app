$apiExe = "c:\Users\Aryan\OneDrive\Desktop\Demotravel\travel-app\TravelApp.Api\bin\Debug\net10.0\TravelApp.Api.exe"
$logPath = "c:\Users\Aryan\OneDrive\Desktop\Demotravel\travel-app\scratch\api.log"

$proc = Start-Process -FilePath $apiExe -ArgumentList "--urls", "http://127.0.0.1:5019", "--environment", "Development" -WorkingDirectory "c:\Users\Aryan\OneDrive\Desktop\Demotravel\travel-app\TravelApp.Api" -RedirectStandardOutput $logPath -RedirectStandardError "c:\Users\Aryan\OneDrive\Desktop\Demotravel\travel-app\scratch\api_err.log" -PassThru

# Wait for server to bind
Start-Sleep -Seconds 4

Write-Output "--- Testing 127.0.0.1:5019/api/hotels ---"
& curl.exe -s -H "X-Brand: wanderly" "http://127.0.0.1:5019/api/hotels" | Select-Object -First 30

Write-Output "`n--- Testing 127.0.0.1:5019/api/tours ---"
& curl.exe -s -H "X-Brand: wanderly" "http://127.0.0.1:5019/api/tours" | Select-Object -First 30

Write-Output "`n--- Testing 127.0.0.1:5019/api/packages ---"
& curl.exe -s -H "X-Brand: wanderly" "http://127.0.0.1:5019/api/packages" | Select-Object -First 30

Write-Output "`n--- Testing TripGoAsia 127.0.0.1:5019/api/hotels ---"
& curl.exe -s -H "X-Brand: travelpro" "http://127.0.0.1:5019/api/hotels" | Select-Object -First 30

Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
Get-Process -Name "TravelApp.Api" -ErrorAction SilentlyContinue | Stop-Process -Force

