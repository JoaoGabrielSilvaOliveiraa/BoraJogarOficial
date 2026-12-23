# Beyond the Game · Bora Jogar 2.0

Desenvolvi o site do **Bora Jogar** com a história que eu, João Gabriel (Dio), compartilho com o José (Rion) e a Helena (Jeen). Na versão 1.0, preservei os geradores de chat, separei as regras do código visual e criei uma API pra cuidar de contas, conteúdo e moderação.

Na **versão 2.0**, integrei a comunidade e as ferramentas que o Rion criou. Mantive a API em C#, o banco SQL Server e as contas da primeira versão. O [guia da 2.0](docs/Versao-2.md) explica a atualização, as páginas, a API, as conquistas, os sons e o que depende do Discord.

**Se a 1.0 já funciona no meu PC**, faço um backup do banco antes de subir a API. Extraio o código em outra pasta e mantenho a mesma conexão. Não preciso cadastrar o Owner de novo. Posso usar `npm.cmd` no PowerShell.

O [guia da versão 1.0 em PDF](docs/Guia-BeyondTheGame.pdf) também está em [Word](docs/Guia-BeyondTheGame.docx). Os comandos abaixo partem da raiz da pasta extraída, a que contém `frontend`, `backend`, `content` e `.vscode`.

## Como rodar

Uso .NET SDK 10, Node.js 22.12 ou superior (testei com Node 24), npm e uma instância do SQL Server em execução. A edição Developer serve para desenvolvimento e testes. No Windows, posso usar a extensão SQL Server da Microsoft no VS Code. O editor do banco é uma escolha pessoal.

1. **Conexão.** A configuração de desenvolvimento pressupõe uma instância padrão em `localhost`, autenticação integrada do Windows e o banco `BeyondTheGame`. A primeira inicialização cria o banco se o login tiver essa permissão. Também posso pedir a criação de um banco vazio e usar uma conta com permissão de alterar seu esquema.
2. **Outra instância.** Se eu usar SQL Express, por exemplo, salvo esta configuração local no PowerShell. Troco a instância se necessário. Não preciso deste comando se a conexão padrão já funciona.

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" 'Server=.\SQLEXPRESS;Database=BeyondTheGame;Integrated Security=True;Encrypt=True;TrustServerCertificate=True' --project backend/src/BeyondTheGame.API
```

Para autenticação SQL, uso `User Id=...;Password=...` no lugar da autenticação integrada. Posso fornecer a conexão por uma variável de ambiente chamada `ConnectionStrings__DefaultConnection`. Evito colocar senhas em scripts, prints e histórico do shell. O User Secrets serve só para desenvolvimento e não criptografa os dados locais.

3. **Dependências.** Na raiz, executo uma vez e repito quando mudar o arquivo de dependências.

```powershell
npm --prefix frontend ci
dotnet restore backend/BeyondTheGame.sln
```

4. **VS Code.** Abro a raiz, instalo C# Dev Kit e inicio **Beyond the Game** com F5. A tarefa do Vite continua no terminal até eu encerrá-la com Ctrl+C. Também posso abrir `backend/BeyondTheGame.sln` no Visual Studio com suporte ao .NET 10 e rodar a interface no segundo terminal.
5. **Opção pelo terminal.** Também posso iniciar os dois processos em terminais separados.

```powershell
dotnet run --project backend/src/BeyondTheGame.API
```

```powershell
npm --prefix frontend run dev
```

Abro [o site](http://127.0.0.1:5173/) e [o Swagger](http://127.0.0.1:5100/swagger). Na primeira execução, aguardo as migrações. A API responde em [api/founders](http://127.0.0.1:5100/api/founders) com Dio, Rion e Jeen. O servidor do Vite encaminha `/api` à porta 5100. Mantenho o mesmo endereço do navegador durante o login para preservar os cookies.

## Como configurar os fundadores

Cada um cria sua própria conta com apelido, e-mail e senha, aceita os termos e abre **Minha conta → Identificador da conta**. Confiro o GUID com a pessoa por um contato conhecido. No computador que tem acesso ao banco certo, executo uma vez por fundador.

```powershell
dotnet run --project backend/src/BeyondTheGame.API -- grant-owner "GUID-DA-CONTA"
```

O comando revoga as sessões da conta promovida. Entro de novo e abro **Minha conta → Painel**. Usar Dio, Rion ou Jeen no cadastro não concede privilégios. Não há conta administrativa nem senha de fábrica.

| Perfil | O que pode fazer |
| --- | --- |
| Visitante | Ler páginas, acessar o Discord, ver a galeria e usar os geradores. Favoritos ficam no navegador. |
| User | Editar o perfil, salvar favoritos na conta, publicar, curtir, comentar, denunciar, disputar rankings, guardar conquistas e gerenciar os próprios dados. |
| Admin | Editar textos, fotos, bios e modelos, moderar publicações, comentários, denúncias e recordes, banir e recuperar contas User. |
| Owner | Também alterar o convite do Discord, promover ou rebaixar Admin e administrar contas Admin. |

O painel não gerencia outros Owners. O acesso ao terminal com conexão ao banco é privilegiado. Os perfis públicos dos três fundadores são registros editoriais separados das contas.

**Fotos.** Posso trocar `frontend/public/fundadores/dio.jpg`, `rion.jpg` e `jeen.jpg` e recompilar. Pelo painel, a foto publicada no SQL Server tem preferência sobre o JPG. Para voltar, escolho **Usar capa padrão** e publico. Os textos iniciais ficam em `content/`. A carga inicial só completa chaves ausentes, mantendo alterações do painel.

**Recuperação.** Confirmo a identidade por um contato conhecido. Um e-mail não verificado não comprova quem é a pessoa. Vou em **Painel → Contas → Gerar código** e entrego em particular. A pessoa abre **Entrar → Esqueci a senha** e define a nova senha. O código aparece uma vez e vale por 15 minutos. Gerar outro revoga o anterior. Para uma conta Owner sem acesso, o operador autorizado do servidor pode executar `dotnet run --project backend/src/BeyondTheGame.API -- issue-code "GUID-DA-CONTA"` em console privado. Nunca registro o código em tickets ou logs.

## Estrutura e testes

- `backend/src/BeyondTheGame.Domain` guarda entidades e a hierarquia de acesso.
- `Application` reúne contratos, interfaces, validação e serviços de caso de uso.
- `Infrastructure` implementa repositórios, Identity, transações, EF Core, migrações e consultas parametrizadas com Dapper.
- `API` expõe controllers, antifalsificação, cookies, limites de uso, Swagger de desenvolvimento e comandos locais.
- `frontend/src` separa páginas React, componentes, serviços, geradores em JavaScript, efeitos e estilos. `content` alimenta a API e a versão estática.

```powershell
npm --prefix frontend test
dotnet test backend/BeyondTheGame.sln
```

Os testes de integração são pulados quando falta `BTG_TEST_SQL`. Para rodar a suíte inteira, aponto essa variável para um **servidor exclusivo de testes**, com permissão de criar e excluir bancos. O teste substitui o nome do banco por `BtgTests_<GUID>`, confere o nome antes de removê-lo e usa uma instância da aplicação por cenário.

```powershell
$env:BTG_TEST_SQL = 'Server=localhost;Database=master;Integrated Security=True;Encrypt=True;TrustServerCertificate=True'
dotnet test backend/BeyondTheGame.sln
Remove-Item Env:BTG_TEST_SQL
```

Para conferir o esquema, abro [schema.sql](docs/schema.sql). Ele inclui as duas migrações e não contém senhas ou conteúdo do grupo. A carga de dados roda em `prepare` ou no início em Development. Para gerar a próxima migração, entro em `backend` e executo com a conexão de desenvolvimento configurada.

```powershell
cd backend
dotnet tool restore
dotnet ef migrations add NomeDaMudanca --project src/BeyondTheGame.Infrastructure --startup-project src/BeyondTheGame.API
cd ..
```

## Publicação

O domínio que o Rion registrar precisa apontar pra uma hospedagem com ASP.NET Core 10, HTTPS e acesso ao SQL Server de produção. Confiro licenciamento, certificado, backup, permissões e limites com o provedor.

1. Compilo a interface antes de publicar. Uso uma pasta de saída limpa. O projeto da API inclui o conteúdo de `frontend/dist` em `wwwroot`.

```powershell
npm --prefix frontend ci
npm --prefix frontend run build
dotnet publish backend/src/BeyondTheGame.API -c Release -o artifacts/publish
```

2. Transfiro **somente o conteúdo de artifacts/publish** para o servidor. Configuro `ASPNETCORE_ENVIRONMENT=Production` e o segredo `ConnectionStrings__DefaultConnection` com uma conexão protegida ao banco correto. Para HTTPS, configuro o certificado no host. Se houver proxy reverso, configuro os cabeçalhos de esquema e IP real somente para proxies confiáveis. Mantenho as chaves de Data Protection persistentes e com acesso restrito.
3. Com backup recente, na pasta publicada, uso a conta de migração para executar `dotnet BeyondTheGame.API.dll prepare`. Depois inicio `dotnet BeyondTheGame.API.dll` pelo host com a conta de execução de permissões mínimas. No servidor, os comandos administrativos aceitam a forma `dotnet BeyondTheGame.API.dll grant-owner "GUID-DA-CONTA"`.
4. Confiro HTTPS, cadastro, saída, antifalsificação, acesso ao painel e persistência após reiniciar. Antes de abrir ao público, reviso os termos e a política de privacidade com os demais fundadores.

A opção `npm --prefix frontend run build:static` gera uma prévia independente do servidor. Ela não tem login, banco ou galeria conectada. Antes de publicar a versão completa, executo novamente `npm --prefix frontend run build`.

## Limites da versão

Os clipes são compartilhados por link. O site não hospeda arquivos de vídeo. Não há login social ou envio de mensagens por e-mail. O site não valida a propriedade do e-mail cadastrado. A quebra das artes pode variar com a fonte, o canal e atualizações dos jogos.

## Créditos

Gerador original, artes adicionais e interface das ferramentas de Rion. Os MP3 de ACE e PENTAKILL foram fornecidos por João para esta integração. Antes de abrir o site ao público, verifico as permissões de uso das mídias e marcas dos jogos. História contada por João Gabriel. Dragão, brasão e modelos do HTML original. Cenário e capas provisórias criados para o projeto. Artes de [Jett](https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/fullportrait.png) e [Ahri](https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Ahri_0.jpg) da Riot Games. Marcas via [Simple Icons](https://simpleicons.org/). Fontes via Fontsource, com licenças em `frontend/public/assets/fonts/`. Projeto independente de fãs.
