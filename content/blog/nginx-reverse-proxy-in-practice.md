---
title: "Entendendo o Nginx: proxies, servidores web e primeiros passos"
description: "Uma introdução ao Nginx, entendendo o que é um proxy reverso, como funciona sua configuração e como começar a explorar a ferramenta com Docker."
date: 2026-12-28
image: /blog/reverse-proxy-in-practice.jpg
minRead: 7
author:
  name: Rafael Paludo
  avatar:
    src: /hero/foto-profile-me.png
    alt: Rafael Paludo
---

Sempre existe aquela ferramenta que parece comum para todo mundo, mas que só de pensar em mexer já dá um frio na barriga. Às vezes falta contexto, outras vezes simplesmente nunca tivemos um motivo para entender como ela funciona.

Para mim, o Nginx era um desses casos. Já tinha ouvido falar bastante, sabia que era importante, mas nunca tinha parado para entender de verdade o que acontecia por trás daquela configuração cheia de diretivas. E, convenhamos, o nome também não ajuda muito na hora de pronunciar.

A documentação oficial é bastante completa, mas nem sempre é a experiência mais amigável para quem está começando. Então resolvi estudar um pouco mais e compartilhar o que fui descobrindo pelo caminho.

A ideia deste artigo é entender o que é um proxy, por que o proxy reverso é tão utilizado e como o Nginx entra nessa história. Também vamos colocar a mão na massa e executar nossa primeira instância usando Docker.

## O que é um proxy?

Antes de falar sobre proxy reverso, vamos entender o que é um proxy.

Um proxy é basicamente um intermediário entre um cliente e um servidor. Em vez de o cliente se comunicar diretamente com o servidor de destino, ele envia sua requisição para um servidor intermediário, que fica responsável por encaminhá-la.

Imagine uma empresa que deseja controlar quais sites seus funcionários podem acessar. Em vez de cada computador acessar a internet diretamente, as requisições passam por um servidor proxy. Nele podem existir regras para bloquear determinados endereços, controlar acessos e até armazenar conteúdo em cache.

O fluxo fica mais ou menos assim:

**Cliente → Proxy → Servidor de destino**

Na prática, o navegador faz uma requisição HTTP para o proxy, que decide o que fazer com ela. Dependendo das regras configuradas, pode encaminhar a requisição, bloqueá-la ou até responder utilizando algum conteúdo armazenado.

Esse tipo de proxy é conhecido como *forward proxy*. Ele atua em nome do cliente, intermediando o acesso aos servidores externos.

## E o que é um proxy reverso?

Agora que entendemos o conceito de proxy, podemos falar sobre o proxy reverso.

A lógica é parecida, mas existe uma diferença importante: em vez de atuar em nome do cliente, o proxy reverso atua em nome dos servidores.

O cliente faz uma requisição para um endereço e, antes de chegar à aplicação responsável por responder, ela passa pelo proxy reverso. Esse intermediário recebe a requisição e decide para qual aplicação deve encaminhá-la.

O fluxo fica assim:

**Cliente → Proxy reverso → Aplicação**

Aqui está o pulo do gato: o cliente não precisa conhecer a estrutura interna dos servidores. Ele conversa com o proxy reverso, enquanto este cuida da comunicação com as aplicações.

Isso abre várias possibilidades:

- **Roteamento:** encaminhar requisições para aplicações diferentes dependendo do caminho ou domínio acessado.
- **Balanceamento de carga:** distribuir requisições entre várias instâncias de uma aplicação.
- **Segurança:** centralizar regras de acesso e reduzir a exposição direta das aplicações internas.
- **Cache:** armazenar respostas para evitar que determinadas requisições precisem chegar até a aplicação.
- **HTTPS:** centralizar a configuração de certificados e a terminação TLS.

É importante lembrar que o proxy reverso pode contribuir para a segurança da infraestrutura, mas não substitui outras medidas de proteção da aplicação.

### Um exemplo interessante: migração de aplicações

Para mim, uma das possibilidades mais interessantes é o roteamento entre aplicações diferentes.

Pense em um site que possui dezenas de páginas e precisa passar por uma migração tecnológica. Talvez a equipe queira sair de uma aplicação antiga e começar a utilizar uma nova arquitetura, mas não seja viável migrar tudo de uma vez.

Com um proxy reverso, podemos fazer essa transição gradualmente.

Imagine que a aplicação antiga continua responsável pela maior parte do site, mas algumas páginas já foram reconstruídas em uma aplicação nova. O proxy pode encaminhar determinadas rotas para a nova aplicação e manter as demais na antiga.

Para o usuário, tudo continua acontecendo no mesmo domínio. Ele não precisa saber que existem duas aplicações trabalhando por trás.

À medida que novas páginas ficam prontas, podemos adicionar outras regras de roteamento até que a migração esteja concluída.

Uau! É uma solução bastante interessante para evoluir aplicações sem precisar fazer uma grande substituição de uma só vez.

## Conhecendo o Nginx

Existem diversas ferramentas que podem atuar como proxy reverso, mas uma das mais conhecidas é o Nginx.

E aqui existe um detalhe interessante: ele não é apenas um proxy reverso.

O Nginx é um servidor web HTTP que também oferece funcionalidades de proxy reverso, balanceamento de carga, cache de conteúdo e proxy para outros protocolos, como TCP e UDP.

Ou seja, ele pode ser utilizado em diferentes cenários, desde servir arquivos estáticos até intermediar a comunicação entre diversas aplicações.

Para este artigo, vamos concentrar nossa atenção na configuração HTTP e no funcionamento básico do servidor.

## Como o Nginx funciona?

O Nginx é uma aplicação como muitas outras: você instala, configura e executa.

A diferença está no que ele faz depois de iniciado. Ele fica aguardando requisições e, de acordo com suas configurações, decide como responder ou encaminhar cada uma delas.

Essas configurações são escritas em arquivos próprios, utilizando uma sintaxe baseada em diretivas.

Uma diretiva é basicamente uma instrução de configuração que informa ao Nginx como determinado comportamento deve funcionar.

Existem dois tipos principais:

- **Diretivas simples:** terminam com ponto e vírgula.
- **Diretivas de bloco:** agrupam outras diretivas dentro de chaves.

Por exemplo:

```nginx
worker_processes auto;
error_log /var/log/nginx/error.log;

events {
    worker_connections 1024;
}
```

Nesse exemplo, `worker_processes` e `error_log` são diretivas simples, enquanto `events` é uma diretiva de bloco.

Essa estrutura permite organizar as configurações por contexto, como configurações globais, HTTP, servidores e rotas.

## Instalando o Nginx com Docker

É possível instalar o Nginx diretamente no sistema operacional, utilizando gerenciadores de pacotes como `apt` ou `yum`. A documentação oficial possui instruções para diferentes distribuições:

https://nginx.org/en/linux_packages.html

Mas, para facilitar nossos testes, vou utilizar Docker.

Se você já tem o Docker instalado, basta executar:

```bash
docker run -d \
  --name nginx \
  -p 8080:80 \
  nginx:latest
```

Esse comando baixa a imagem oficial do Nginx e cria um container chamado `nginx`.

Alguns detalhes importantes:

- `-d`: executa o container em segundo plano (*detached*).
- `--name nginx`: define o nome do container.
- `-p 8080:80`: publica a porta 80 do container na porta 8080 da máquina host.
- `nginx:latest`: utiliza a imagem do Nginx com a tag `latest`.

Perceba que temos duas portas diferentes. A aplicação continua escutando na porta 80 dentro do container, mas podemos acessá-la pela porta 8080 da nossa máquina.

Agora vamos verificar se o container está rodando:

```bash
docker ps
```

Se tudo deu certo, você deverá encontrar o container `nginx` na lista.

Vamos testar no navegador:

```text
http://localhost:8080
```

Se aparecer a página padrão do Nginx, significa que nossa primeira instância está funcionando!

## Conhecendo os arquivos de configuração

Agora vem a parte interessante. Vamos entrar no container para entender como o Nginx está configurado.

```bash
docker exec -it nginx sh
```

O comando abre um terminal dentro do container. Como estamos utilizando uma imagem baseada em Alpine, o shell disponível é o `sh`.

Vamos acessar o diretório de configuração:

```bash
cd /etc/nginx
ls
```

O principal arquivo que vamos encontrar é o `nginx.conf`.

Ele funciona como o arquivo central de configuração do Nginx. É nele que definimos parâmetros gerais e indicamos onde estão as configurações complementares.

Vamos dar uma olhada:

```bash
cat nginx.conf
```

O conteúdo pode variar conforme a imagem e a versão utilizadas, mas será parecido com este:

```nginx
user nginx;
worker_processes auto;

error_log /var/log/nginx/error.log notice;
pid /run/nginx.pid;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;

    sendfile on;
    keepalive_timeout 65;

    include /etc/nginx/conf.d/*.conf;
}
```

Não precisamos entender todas essas configurações agora. Quero chamar atenção para alguns pontos.

- `user`: define o usuário utilizado pelos processos de trabalho do Nginx.
- `worker_processes`: define a quantidade de processos de trabalho.
- `error_log`: define onde os erros serão registrados.
- `events`: contém configurações relacionadas ao processamento de conexões.
- `http`: agrupa as configurações relacionadas ao protocolo HTTP.
- `include`: permite incorporar outros arquivos de configuração.

Repare especialmente nesta última diretiva:

```nginx
include /etc/nginx/conf.d/*.conf;
```

Ela indica que os arquivos `.conf` encontrados dentro de `/etc/nginx/conf.d/` também farão parte da configuração do Nginx.

Isso é bastante útil porque permite separar as configurações em arquivos menores, em vez de concentrar tudo em um único arquivo.

É nesse diretório que normalmente encontramos o arquivo `default.conf`.

## Conhecendo o default.conf

Vamos acessar o diretório:

```bash
cd /etc/nginx/conf.d/
ls
```

Na imagem oficial que estamos utilizando, normalmente encontraremos um arquivo chamado `default.conf`.

Vamos visualizar seu conteúdo:

```bash
cat default.conf
```

O arquivo possui algumas configurações padrão para servir a página HTML do Nginx. Simplificando, podemos representar o funcionamento principal com este exemplo:

```nginx
server {
    listen 80;
    server_name localhost;

    location / {
        root /usr/share/nginx/html;
        index index.html;
    }
}
```

Vamos entender o que está acontecendo:

- `server`: define um bloco de configuração para um servidor HTTP virtual.
- `listen 80`: informa que o servidor deve escutar na porta 80.
- `server_name localhost`: define um nome que pode ser utilizado para selecionar esse servidor.
- `location /`: define como tratar requisições que correspondem a esse caminho.
- `root`: indica o diretório onde estão os arquivos estáticos.
- `index`: define os arquivos que podem ser utilizados como página padrão.

Uma observação importante: o `server_name` participa da seleção do bloco `server` com base no nome solicitado pelo cliente. Se não houver correspondência, o Nginx pode utilizar o servidor padrão daquela porta, conforme a configuração.

Já o `location /` é responsável por definir o comportamento para as requisições que correspondem à raiz e aos caminhos abrangidos por essa regra.

No nosso exemplo, quando acessamos:

```text
http://localhost:8080/
```

A requisição chega ao Nginx, que procura uma configuração compatível e encontra o bloco `location /`. Como existe uma diretiva `root`, ele procura o arquivo solicitado dentro do diretório `/usr/share/nginx/html`.

Se o caminho corresponder à raiz, o Nginx procura um dos arquivos definidos em `index`, como `index.html`.

Simples, né?

## Testando com curl

Podemos fazer a mesma requisição pelo terminal:

```bash
curl -i http://localhost:8080/
```

A opção `-i` permite visualizar também os cabeçalhos HTTP da resposta.

O esperado é receber um status `200 OK` e o HTML da página padrão do Nginx.

Se quiser testar uma rota que não possui um arquivo correspondente, experimente:

```bash
curl -i http://localhost:8080/rota-inexistente
```

Nesse caso, o servidor deverá retornar um erro `404 Not Found`, pois não encontrou o recurso solicitado.

Também podemos verificar os logs do container:

```bash
docker logs nginx
```

Assim conseguimos observar as requisições que chegaram ao servidor.

## E agora?

Neste primeiro contato, conseguimos entender um pouco melhor o papel do Nginx, conhecer sua estrutura de configuração e executar uma instância utilizando Docker.

Ainda não configuramos um proxy reverso de verdade, mas já temos uma base para entender como isso funciona.

No próximo artigo quero explorar justamente essa parte: utilizar o Nginx para encaminhar requisições entre aplicações diferentes.

A ideia será criar duas aplicações Node.js, colocá-las em containers separados e configurar o Nginx para decidir qual delas deve receber cada requisição.

Assim conseguimos sair da teoria e visualizar na prática como esse tipo de arquitetura funciona.

## Referências

- [Documentação oficial do Nginx](https://nginx.org/en/docs/)
- [Nginx — Beginner's Guide](https://nginx.org/en/docs/beginners_guide.html)
- [Nginx — Linux Packages](https://nginx.org/en/linux_packages.html)
- [Cloudflare — What is a reverse proxy?](https://www.cloudflare.com/learning/cdn/glossary/reverse-proxy/)
- [Docker — Publishing and exposing ports](https://docs.docker.com/engine/network/#published-ports)
