Hallownest - Web
Guia para iniciar os servidores

Este projeto utiliza dois servidores separados:

- **Next.js:** responsável por disponibilizar a API.
- **HTTP Server:** responsável por abrir o site desenvolvido em HTML, CSS e JavaScript.

1. Iniciar a API (Next.js)

Abra o primeiro terminal no VS Code e execute:

```powershell
cd "C:\Users\user do computador\Aqui pasta que esta localizada o projeto \Hallownest - Web\HallownestAPI-main"
npm.cmd run dev
```

A API será iniciada no endereço:

```text
http://localhost:112
```

Não feche esse terminal enquanto estiver utilizando o projeto

2. Iniciar o site HTML

Abra um segundo terminal no VS Code e execute:

```powershell
cd "C:\Users\user do computador\pasta que esta localizada o projeto\Hallownest - Web"
npx.cmd http-server -p 5500
```

Esse comando inicia o servidor responsável por abrir os arquivos HTML, CSS e JavaScript

3. Acessar o site

Depois de iniciar os dois servidores, abra o navegador e acesse:

```text
http://localhost:5500
```

O projeto do grupo que é o Hallownest - Web vai ser aberto no navegador
4. Encerrar os servidores

Para encerrar os servidores:

1. Selecione o primeiro terminal
2. Pressione `Ctrl + C`.
3. Selecione o segundo terminal
4. Pressione `Ctrl + C`.

Os dois servidores serão encerrados.

5. Observações
- É necessário manter os dois terminais abertos enquanto utiliza o projeto
- O Node.js e o npm precisam estar instalados no computador
- O site é acessado pela porta `5500`, enquanto a API utiliza a porta `112`

Essa API ja tem um modelo pronto dela, porem para esse trabalho o nosso grupo desenvolveu outra interface que é o index.html, 
script.js e style.css dentro do public de HallownestAPI - main
