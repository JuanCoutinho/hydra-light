import smtplib
import time
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

class SpamReportEngine:
    def __init__(self, email, password, use_lab=False):
        self.email = email
        self.password = password
        self.use_lab = use_lab
        
        # Modo Lab: Você vai rodar um servidor de defesa na sua máquina
        # Modo Real: Gmail oficial
        if use_lab:
            self.smtp_server = "localhost"
            self.smtp_port = 1025
        else:
            self.smtp_server = "smtp.gmail.com"
            self.smtp_port = 587

    def execute_test(self, target_number, count=1, delay=2):
        print(f"[DEBUG] Conectando a {self.smtp_server}:{self.smtp_port}...")
        try:
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            
            if not self.use_lab:
                server.starttls() # Criptografia real
                server.login(self.email, self.password)
                print("[DEBUG] Autenticação bem-sucedida!")

            for i in range(count):
                msg = MIMEMultipart()
                msg['From'] = self.email
                msg['To'] = "support@whatsapp.com"
                msg['Subject'] = f"REPORT-ID-{int(time.time())}"
                
                body = f"TESTE DE SEGURANÇA TCC\nALVO: {target_number}\nESTADO: EXECUTANDO DISPARO REAL."
                msg.attach(MIMEText(body, 'plain'))
                
                server.send_message(msg)
                print(f"[TIRO {i+1}] E-mail enviado com sucesso.")
                
                if i < count - 1:
                    time.sleep(delay)
            
            server.quit()
            return True
        except Exception as e:
            print(f"\n[FALHA NO GATILHO] Erro real detectado: {e}")
            return False
