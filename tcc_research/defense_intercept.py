import asyncio
from aiosmtpd.controller import Controller

class DefenseMonitor:
    async def handle_DATA(self, server, session, envelope):
        print("\n" + "="*50)
        print("[ALERTA DE SEGURANÇA] Requisição de Spam Report detectada!")
        print(f"Origem: {envelope.mail_from}")
        print(f"Destino: {envelope.rcpt_tos}")
        print("-" * 50)
        print("CONTEÚDO INTERCEPTADO:")
        print(envelope.content.decode('utf8', errors='replace'))
        print("="*50 + "\n")
        return '250 OK'

if __name__ == '__main__':
    # Este é o seu "Vírus do Bem" / Software de Defesa
    # Ele escuta na porta 1025 do seu PC (seu Lab)
    print("Iniciando monitor de defesa (Escutando na porta 1025)...")
    handler = DefenseMonitor()
    controller = Controller(handler, hostname='localhost', port=1025)
    controller.start()
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        controller.stop()
