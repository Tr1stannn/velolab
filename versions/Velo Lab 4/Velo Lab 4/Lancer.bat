@echo off
rem VeloLab.4 - lance un petit serveur local puis ouvre l'application dans ton navigateur
start "VeloLab" /min powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
