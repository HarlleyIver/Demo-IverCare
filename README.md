# IverCare — Demo comercial

**Funcionário Virtual para clínicas** · módulo *Retorno Inteligente*.
Demonstração com dados fictícios da Estética Daiana Maia Ressutti — o envio
de WhatsApp é **simulado** (a versão completa usa a WhatsApp Cloud API oficial).

Um produto **IverCode**.

## Rodar localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3000 — o login aceita qualquer credencial (já vem
preenchido).

## O que mostrar na apresentação

1. **Login → Dashboard** — faturamento recuperado, pacientes aguardando
   retorno, gráfico de evolução.
2. **Executar rotina** (botão no topo) — o IverCare envia as mensagens do
   dia ao vivo, as pacientes respondem e o dashboard atualiza sozinho.
3. **Mensagens** — as conversas de WhatsApp; dá pra simular resposta e
   confirmar agendamento.
4. **Procedimentos → Registrar** — mostre que registrar leva 15 segundos e
   os retornos são agendados automaticamente.
5. **Retornos & regras** — tudo configurável por procedimento, nada fixo.

Os retornos "de hoje" vencem sempre no dia em que a demo é aberta — funciona
em qualquer data. Pra reapresentar, use **Reiniciar demo** (barra lateral) ou
recarregue a página (F5).

## Publicar na Vercel

1. Crie um repositório no GitHub e envie o código:

   ```bash
   git remote add origin https://github.com/SEU-USUARIO/ivercare-demo.git
   git push -u origin main
   ```

2. Em [vercel.com/new](https://vercel.com/new), importe o repositório
   `ivercare-demo` e clique em **Deploy** — sem variável de ambiente, sem
   configuração extra.

## Stack

Next.js 16 · React 19 · Tailwind CSS 4 · shadcn/ui · Recharts.
Todo o estado vive no navegador (sem backend) — este projeto é a
especificação visual do produto real.
