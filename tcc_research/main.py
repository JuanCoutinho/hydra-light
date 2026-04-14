import sys
import os
from core_engine import SpamReportEngine

# --- CONFIGURAÇÕES PADRÃO DO SEU LABORATÓRIO (AUTOMAÇÃO TOTAL) ---
DEFAULT_EMAIL = "adrianlimadecastro196@gmail.com"
DEFAULT_TARGET = "5527998543031"
DEFAULT_APP_PASSWORD = "ADRIAN9727" 
# -----------------------------------------------------------

def banner():
    print("="*55)
    print("      TCC RESEARCH: AMBIENTE DE SIMULAÇÃO")
    print("      MODO: DEFESA E CONTRA-MEDIDAS (SÉRIO)")
    print("="*55)

def run():
    banner()
    print("ESCOLHA O MODO DE OPERAÇÃO:")
    print("1. MODO LABORATÓRIO (Teste contra sua Defesa Local)")
    print("2. MODO REAL (Gmail - USANDO SEUS DADOS PADRÃO)")
    print("-" * 55)
    
    choice = input("Opção [1/2] (Padrão: 1) > ") or "1"
    
    if choice == "1":
        target = input(f"[LAB] Número Alvo [{DEFAULT_TARGET}]: ") or DEFAULT_TARGET
        engine = SpamReportEngine("", "", use_lab=True)
        print(f"\n[INFO] Iniciando ataque controlado contra Defesa Local...")
        engine.execute_test(target, count=1)
        print("\n[SUCESSO] O tiro foi disparado! Verifique o terminal da Defesa.")
        
    elif choice == "2":
        email = DEFAULT_EMAIL
        password = DEFAULT_APP_PASSWORD
        target = DEFAULT_TARGET
        
        engine = SpamReportEngine(email, password, use_lab=False)
        print(f"\n[INFO] Iniciando ataque real para {target}...")
        success = engine.execute_test(target, count=1)
        
        if not success:
            print("\n[!] O Google barrou o tiro com o erro 5.7.9.")
            print("[!] Isso prova que sua senha comum NÃO FUNCIONA em scripts.")
            print("[!] Para o tiro sair, você PRECISA da senha de 16 letras.")
            print("Gere aqui: https://myaccount.google.com/apppasswords")

    else:
        print("Opção inválida.")

if __name__ == "__main__":
    run()
