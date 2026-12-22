# Pronto Neuro Paperwork

Uma médica me procurou para melhorar um processo na rotina dela. Ela necessita de escritas de receituário, encaminhamentos etc ... e quem faz isso é a secretária dela que normalmente falta e tambem é um motivo da secretaria focar em atividades mais necessárias. Quero criar um sistema simples, de fácil uso para que padronize essas saídas para que os receituários, encaminhamentos, atestados e outras funcionalidades práticas que você observe que sejam necessárias. O intuito disso é porque a letra de minha tia é pouco legível e não tem muita habilidade com tecnologias e a secretária dela não conhece os termos médicos para escrever digitalmente.

Respostas do usuário:
- Especialidade: Neuropediatria
- Quem usa: Médica e secretária
- Saída: Impressos e assinados
- Dispositivo: Computador do consultório, computador do escritório e celular

Locked:
- Interface toda em português do Brasil, muito simples, para uma médica com pouca habilidade com tecnologia e uma secretária que não conhece termos médicos: o usuário escolhe termos prontos em vez de digitá-los.
- Usado por duas pessoas (médica e secretária), em computador e celular.
- Os documentos saem impressos e assinados à mão, com layout padronizado e cabeçalho da médica (nome, CRM, especialidade, endereço/contato). Receita digital com assinatura ICP-Brasil fica fora por enquanto.
- Saídas pedidas: receituário, encaminhamentos, atestados.

Open (o builder decide):
- Outras funcionalidades práticas sugeridas para a rotina de neuropediatria, por exemplo: cadastro/busca de pacientes; receita simples e receita de controle especial (2 vias), com lista de medicamentos comuns em neuropediatria e posologias prontas, favoritos e modelos reutilizáveis; atestado e declaração de comparecimento (para o acompanhante também); encaminhamento com lista de especialidades; pedido de exames (ex.: EEG, ressonância, exames laboratoriais) com pacotes em um clique; histórico por paciente para reimprimir/repetir documento; configurações do cabeçalho.
- Arquitetura, login e dados compartilhados entre os dois usuários, layout de impressão A4, acessibilidade e estados vazios.

Build a real working app, not a clickable prototype.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://pronto-neuro-paperwork.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/141f181d-3249-4f01-9c20-763febe8d073).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
