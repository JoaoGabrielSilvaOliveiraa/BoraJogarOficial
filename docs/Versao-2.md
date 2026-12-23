# Beyond the Game · Bora Jogar 2.2

Eu aproveitei o site do Rion e mantive a aplicação da 1.0. Quem já tinha uma conta continua usando o mesmo apelido e a mesma senha. Os geradores anteriores, a galeria, o editor de perfis, as fotos, os favoritos, a recuperação de senha e o painel continuam disponíveis.

## Da versão 2.1 para a 2.2

Paro o Vite e a API com **Ctrl+C** e guardo uma cópia da pasta do projeto. Extraio o ZIP de atualização dentro de `BeyondTheGame`, ao lado de `backend`, `docs` e `frontend`. Comparo personalizações antes de substituir arquivos. Se ainda estiver na 2.0, uso o ZIP completo em outra pasta. Não há nova dependência nem alteração de esquema no SQL Server.

Na raiz do projeto, uso dois terminais do VS Code. No primeiro, executo `dotnet run --project backend/src/BeyondTheGame.API`. No segundo, executo `npm.cmd --prefix frontend run dev`. Recarrego com **Ctrl+F5**. Para publicar, gero o frontend antes de publicar a API.

### Como desbloqueio ROAD ROLLER DA!

Digito `dio` ou `zawarudo`, espero o relógio dourado aparecer e digito `ace` enquanto ele bate. No celular, uso o campo de **Conquistas** e toco em **Testar** uma vez para cada palavra. O segundo comando precisa ser outro segredo válido. Repetir o primeiro, digitar `roadroller` diretamente ou tentar durante a volta do tempo não ativa o efeito. O comando interceptado não toca nem libera a conquista dele.

- Em `segredos.js`, teclado, formulário, cliques, AFK e Konami passam pelo mesmo bloqueio. Durante uma sequência, os comandos são descartados. A exceção fica disponível do impacto de ZA WARUDO até os ponteiros começarem a girar, entre 1,84 e 8,06 segundos. Depois da animação e do áudio há uma pausa de 300 ms. **Esc** ou ocultar a aba interrompe a sequência.
- Em `tempo.js`, mantenho o cenário congelado e troco o relógio pela animação de `roadroller.js`. Reaproveito os 44 quadros transparentes do GIF em `assets/img/roadroller.webp`, organizados em 8 colunas de 383 × 222 pixels. A queda coincide com a batida em 2,76 s de `assets/audio/roadroller.mp3`. A faixa combina o grito, impactos e o retorno do tempo. Com redução de movimento, exibo uma pose estática sem tremores nem compressão da página.
- Para visitantes, salvo o progresso neste navegador. Com login, envio as descobertas em ordem. O serviço C# exige a descoberta de ZA WARUDO para registrar ROAD ROLLER e evita duplicatas. A janela de tempo é controlada pelo navegador. O servidor não recebe o histórico do teclado nem comprova a execução da animação.

## Histórico da versão 2.1

Se já estou na 2.0, paro a API e o Vite, guardo uma cópia do projeto e extraio a atualização na pasta que contém `backend`, `frontend` e `docs`. Se eu tiver personalizações nesses arquivos, comparo as diferenças no VS Code antes de substituir. Reinicio a API e o Vite com os comandos habituais e recarrego a página com **Ctrl+F5**. Não há novas dependências nem mudanças de esquema no SQL Server. Para uma publicação, refaço o build do frontend antes do `dotnet publish`.

Para testar, digito `za warudo` ou `zawarudo` fora dos campos de texto. No celular, abro **Conquistas** e uso **Testar**. O atalho `dio` mantém a descoberta antiga e também libera a nova. O aviso aparece quando o tempo volta. Posso encerrar a cena com **Esc** ou desligar o som pelo botão no canto. Com redução de movimento ativa, o relógio aparece sem a onda e sem giros.

O arquivo `frontend/public/assets/audio/zawarudo.mp3` combina o grito da primeira gravação com a parada, cinco batidas e a volta da segunda. Se eu trocar a faixa, ajusto os tempos em segundos no início de `frontend/public/assets/js/nucleo/tempo.js`. Os estilos do relógio ficam em `frontend/public/assets/css/tempo.css`.

## Como atualizo a minha instalação do Windows

1. Encerro os dois terminais em execução com **Ctrl+C**. No SSMS, confirmo o servidor e abro **Bancos de Dados → BeyondTheGame**. Clico com o botão direito no banco e escolho **Tarefas → Fazer Backup**. Faço um backup completo em um arquivo novo e marco a verificação após a gravação.
2. Mantenho uma cópia da pasta antiga. Extraio a 2.2 em outra pasta e abro a pasta **BeyondTheGame** no VS Code. Se eu tiver trocado fotos diretamente na 1.0, copio esses JPGs para `frontend/public/fundadores`. Fotos salvas pelo painel continuam no SQL Server.
3. Mantenho a mesma conexão. A configuração de desenvolvimento usa SQL Server local com autenticação do Windows e o banco `BeyondTheGame`. O identificador de User Secrets foi preservado. Se eu tiver alterado arquivos de configuração na 1.0, confiro esses valores antes de iniciar.
4. No terminal do VS Code, na raiz que contém as pastas frontend e backend, executo as três linhas abaixo.

```powershell
dotnet restore backend/BeyondTheGame.sln
npm.cmd --prefix frontend ci
dotnet run --project backend/src/BeyondTheGame.API
```

5. Aguardo a API responder na porta 5100. Em outro terminal, na mesma pasta, inicio a interface.

```powershell
npm.cmd --prefix frontend run dev
```

6. Abro [o site local](http://127.0.0.1:5173), entro com a conta que já usava e confiro o painel. Se a API não iniciar, verifico o serviço MSSQLSERVER, a configuração efetiva da conexão e a permissão para alterar o esquema. Não apago o banco para resolver uma falha de migração.

Em Development, a API aplica as migrações pendentes. No SSMS, posso confirmar a atualização com a consulta abaixo.

```sql
USE [BeyondTheGame];
SELECT [MigrationId] FROM [dbo].[__EFMigrationsHistory] ORDER BY [MigrationId];
SELECT [Kind], COUNT_BIG(*) AS [Total] FROM [dbo].[Arts] GROUP BY [Kind];
```

Espero encontrar `InitialSqlServer` e `CommunityV2`. As artes antigas passam a ter tipo `ascii`. As curtidas antigas continuam no total. Como a 1.0 não registrava a data da curtida, elas ficam fora da janela semanal. O script `docs/schema.sql` é idempotente e serve também para revisão. Não preciso executá-lo por cima da migração automática. Para reverter uma atualização problemática, paro os processos e restauro o backup em um banco separado antes de apontar a versão anterior para ele.

## O que testar no navegador

| Página | Como uso |
| --- | --- |
| Início | Digito `ace` ou `penta` com o foco fora de campos. Cinco cliques rápidos no dragão também revelam um segredo. |
| Conquistas | Acompanho os 26 segredos. No celular, uso o campo de palavra secreta e o botão Testar. O progresso de visitante fica no navegador. Ao entrar, vejo apenas as descobertas da minha conta. |
| Comunidade | Filtro miras, artes de LoL e VALORANT ou clipes. Ordeno por curtidas ou data e vejo os destaques dos últimos sete dias. |
| Clipes | Entro, abro **Publicar → Clipe**, informo um título e colo um link de YouTube, Twitch, Medal ou de uma mensagem no Discord do grupo. O player depende de quem hospeda o vídeo. Mensagens abrem no Discord e respeitam o acesso ao canal. |
| Perfil público | Clico no nome do autor para ver publicações, números, recordes e até 12 tipos de selo. E-mail e Riot ID ficam fora desse perfil. |
| Ferramentas | Testo as miras de VALORANT e CS2, conversão de sensibilidade, FOV, zoom, estilos de nick e os testes de reflexo e mira. Visitantes treinam sem participar do ranking. |
| Geradores | Uso os editores da primeira versão ou entro em **Gerador ASCII do Rion** para acessar a interface e os modelos do arquivo enviado. O painel de modelos continua ligado ao catálogo da 1.0. |
| O Reino e Equipe | Vejo os jogos, eventos, perguntas frequentes, fundadores, contatos da equipe e disponibilidade das calls. |
| Minha conta | Edito meus dados, acesso o perfil público e baixo uma cópia em JSON. A exclusão exige a senha atual e a confirmação APAGAR. É permanente. |

## Como organizei o código

- **Domain** define as entidades e as permissões. Uma publicação continua sendo uma linha em `Arts`. O tipo diferencia arte, mira e clipe. Comentários, denúncias, descobertas, partidas e recordes têm estruturas próprias.
- **Application** reúne as regras em C#. `FeedService` e `FeedRules` validam e moderam publicações. `ClipLinks` extrai a referência do vídeo. `ProgressService` e `ChallengeRules` tratam descobertas e resultados. `GameTools` e `GameCodes` calculam conversões, alfabetos e códigos de compartilhamento.
- **Infrastructure** implementa os repositórios, o acesso ao SQL Server, o Identity, as migrações e os avisos opcionais. A solução mantém EF Core e Dapper. O servidor em JavaScript do projeto de referência não roda na aplicação.
- **API** expõe os controllers ASP.NET Core. No ambiente de desenvolvimento, abro [Swagger](http://127.0.0.1:5100/swagger). A sessão usa cookies. Para as requisições que alteram dados, leio o token em `GET /api/session` e envio `X-CSRF-TOKEN`. Renovo a sessão após entrar.
- **Frontend** mantém as páginas em React e TypeScript. As páginas adicionais ficam em `frontend/public`, com estilos, imagens e módulos do Rion adaptados em `assets`. O navegador cuida de teclado, área de transferência, canvas, renderização, áudio, cronômetro e prévia local das calculadoras. O nick digitado e as imagens convertidas pelo gerador ficam no dispositivo. O cliente dos jogos usa as respostas de C# quando a API está conectada.

| Grupo de rotas | Responsabilidade |
| --- | --- |
| `/api/posts`, `/api/comentarios`, `/api/destaques` | Publicação, ordenação, filtros, curtidas, comentários e destaques |
| `/api/usuarios/{id}`, `/api/achievements` | Perfil e descobertas individuais |
| `/api/testes`, `/api/tools`, `/api/sounds` | Partidas, rankings, conversões, códigos e catálogo de áudio |
| `/api/mod`, `/api/admin` | Denúncias, liberação, remoção de recordes, bloqueios e painel |
| `/api/conta/dados`, `/api/conta` | Exportação e exclusão da conta |

## Sons e conquistas

Os arquivos enviados estão em `frontend/public/assets/audio/ace.mp3` e `penta.mp3`. O player pula os primeiros 1,25 s de silêncio de PENTAKILL. Se eu trocar por uma gravação sem silêncio, ajusto o ponto de entrada em `frontend/public/assets/js/nucleo/sons.js`. A gravação de ACE começa do início. O botão no canto interrompe o áudio e grava a preferência. Bloqueios de reprodução automática podem exigir uma interação com a página.

O atalho de Dio usa a faixa de ZA WARUDO e conserva o efeito de Web Audio caso a gravação falhe. Os outros 21 efeitos usam Web Audio. Posso substituir um efeito por um arquivo autorizado com o identificador do segredo, por exemplo `dio.mp3`. A API procura MP3, OGG e WAV. Ao publicar, recompilo a interface e a API. Só preciso registrar um identificador novo ao criar uma conquista. A lista de nomes fica em `frontend/src/data/secrets.json` e os gatilhos em `nucleo/segredos.js`. O servidor recebe o identificador de uma descoberta, sem histórico das teclas digitadas.

## Moderação e privacidade

Uma conta pode publicar até 10 vezes por dia com 30 segundos entre envios. Comentários têm até 280 caracteres, intervalo de 10 segundos e limite de 50 por dia. Cada publicação aceita até 200 comentários. A terceira denúncia de contas diferentes oculta a publicação. Abro **Painel → Moderar denúncias** para revisar. O banimento bloqueia a conta e permite desbanir pelo painel. A exclusão solicitada pelo titular é uma operação separada. Antes de excluir um Owner, confiro se outro fundador tem acesso administrativo.

O servidor gera as partidas classificadas, aceita cada partida uma vez, verifica tempos e calcula a pontuação. Um teste de reflexo tem cinco rodadas. O teste de mira tem 30 alvos. Essas validações não impedem toda manipulação do navegador. Um moderador pode excluir recordes suspeitos.

## Discord e hospedagem

Mantive o login local. O convite pode ser atualizado pelo Owner. A página do Reino consulta o widget público do servidor `1044113933700710490`. Se o Discord responder `50004 Widget Disabled`, um administrador pode ativar o widget nas configurações do servidor e conferir quais salas deseja deixar públicas. Sem ele o convite continua disponível. O site não força a visibilidade de canais privados.

Os avisos de publicação e denúncia ficam desligados até eu configurar os segredos `Discord__CommunityWebhook` e `Discord__ModerationWebhook` no host. Uso `Site__PublicUrl` com o endereço HTTPS do site para os links. Não coloco URLs de webhook no Git. Não há importação dos bancos de desenvolvimento do Rion.

Para produção sigo o [README](../README.md). Gero o frontend antes do `dotnet publish`, faço backup, rodo `dotnet BeyondTheGame.API.dll prepare` com permissão para migrar e inicio com permissões de execução. Só a pasta publicada vai para o host. A prévia estática não substitui a API e o SQL Server.

## Como verifico a entrega

`npm.cmd --prefix frontend test` roda os testes do navegador em Node. `dotnet test backend/BeyondTheGame.sln` roda os testes .NET. Para incluir os testes de SQL Server, configuro `BTG_TEST_SQL` como descrito no README, em uma instância de testes. As credenciais de desenvolvimento e os dados de teste não fazem parte do pacote.
