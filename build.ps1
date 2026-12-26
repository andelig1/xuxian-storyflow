$ErrorActionPreference="Stop"
Set-Location $PSScriptRoot
$unity="D:/Program Files/2022.3.48f1c1/Editor/Data/PlaybackEngines/AndroidPlayer"
if(!$env:ANDROID_HOME){$env:ANDROID_HOME="$unity/SDK"}
if(!$env:JAVA_HOME){$env:JAVA_HOME="$unity/OpenJDK"}
$env:Path="$env:JAVA_HOME/bin;$env:ANDROID_HOME/build-tools/34.0.0;$env:Path"
$jar="$env:ANDROID_HOME/platforms/android-34/android.jar"
function Invoke-BuildStep { $tool=$args[0];$params=$args[1..($args.Length-1)]; & $tool @params; if($LASTEXITCODE){throw "$tool failed"} }
New-Item -ItemType Directory -Force build/assets,build/classes,build/dex,signing | Out-Null
Copy-Item index.html build/assets
Invoke-BuildStep aapt2.exe compile --dir android/res -o build/resources.zip
Invoke-BuildStep aapt2.exe link -I $jar --manifest android/AndroidManifest.xml -A build/assets -o build/app.apk build/resources.zip
Invoke-BuildStep javac.exe -encoding UTF-8 -source 8 -target 8 -classpath $jar -d build/classes android/MainActivity.java
Invoke-BuildStep jar.exe cf build/classes.jar -C build/classes .
Invoke-BuildStep java.exe -cp "$env:ANDROID_HOME/build-tools/34.0.0/lib/d8.jar" com.android.tools.r8.D8 --lib $jar --min-api 26 --output build/dex build/classes.jar
Invoke-BuildStep jar.exe uf build/app.apk -C build/dex classes.dex
Invoke-BuildStep zipalign.exe -f 4 build/app.apk build/aligned.apk
if(!(Test-Path signing/app.jks)){
 $secret=[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
 [IO.File]::WriteAllText("$PSScriptRoot/signing/pass",$secret)
 Invoke-BuildStep keytool.exe -genkeypair -keystore signing/app.jks "-storepass:file" signing/pass "-keypass:file" signing/pass -alias xuxian -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Xuxian"
}
$signer="$env:ANDROID_HOME/build-tools/34.0.0/lib/apksigner.jar"
Invoke-BuildStep java.exe -jar $signer sign --ks signing/app.jks --ks-pass file:signing/pass --out Xuxian.apk build/aligned.apk
Invoke-BuildStep java.exe -jar $signer verify --verbose Xuxian.apk


