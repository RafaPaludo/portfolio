---
title: "Entendendo Reverse Proxy na prática: Nginx, Node.js e Docker"
description: Como funciona o Proxy Reverso de forma simplificada e como podemos utilizar essa ferramenta de forma profissional nos projetos de desenvolvimento
date: 2026-12-20
image: /blog/reverse-proxy-in-practice.jpg
minRead: 7
author:
  name: Rafael Paludo
  avatar:
    src: /hero/foto-profile-me.png
    alt: Rafael Paludo
---

Sempre existe aquela ferramenta ou tecnologia que por mais comum que pareça para outras pessoas, dá um frio na barriga só de pensar, seja por que não temos o contexto necessário para entendê-la, ou simplesmente não faz tanto sentido em determinado momento. Talvez para mim uma dessas coisas seja o famoso proxy reverso, principalmente o Nginx, o nome por si só já é estranho de pronunciar, e a documentação é meio quadrada, com pouca cor, imagens e recursos que facilitem a compreensão.

A ideia desse artigo é trazer um pouco do que aprendi sobre essa ferramenta, abordar os pontos principais, trazendo aplicação prática e motivação do porquê ainda faz sentido utilizar.

## O que é um proxy?

Antes de explicar o que é um proxy reverso, vamos entender primeiro o que é um proxy. Um proxy, também chamado de web proxy ou servidor proxy, é um servidor intermediário entre clientes (hosts) e servidores. O fluxo é, o cliente faz uma requisição para um determinado servidor, por exemplo google.com. Ao invés da requisição chegar diretamente ao servidor de origem, pode haver um servidor proxy no meio do caminho, ele recebe a solicitação e passa ela para o servidor de destino. Na verdade nem sempre o proxy irá repassar, pois nesse servidor podemos configurar algumas regras que permita ou não o cliente acessar determinado recurso, seja por conta de segurança ou por questões de controle de acesso. Isso é muito comum em instituições governamentais, escolas e demais instituições que precisam ter um maior controle do que os usuários podem acessar.

Na prática, podemos imaginar que um navegador está mandando uma requisição http para um servidor X, por exemplo rodando um express que responde uma página web. Antes da requição chegar nesse servidor express, existe um outro servidor no meio, pode ser também um servidor express, com algumas validações que permitem ou não encaminhar a requisição ao servidor final.

#COlocar uma imagem de um navegador -> proxy -> servidor.

## O que é um proxy reverso?

Agora que entendemos o que é um proxy, podemos compreender melhor o que é um proxy reverso. Ele funciona bem parecido, porém o detalhe que muda é onde ele está "posicionado" na arquitetura. Enquanto um proxy padrão filtra as requisições que saem do cliente, permitindo ou não que elas passem, um proxy reverso está do lado do servidor, recebendo as requisições e filtrando elas para permitir ou não que cheguem no servidor final. 

Aqui que está o pulo do gato, pois esse tipo de proxy é fundamental para a segurança do servidor, pois podemos fazer um controle minucioso do que chega para a aplicação, possibilitando diversas regras de negócio, desde restrigir acesso por IP, até mesmo filtrar requisições específicas ou mesmo encaminhar requisições para servidores diferentes, dando grande poder de escala a aplicação backend.

Para mim, a possibilidade de encaminhar as requisições para diversos servidores é a funcionalidade mais interessante. Pois pensando em aplicações de frontend e SSR, poder determinar rotas específicas que sejam encaminhadas para servidores diferentes é muito útil. Pense na migração de um site, quando existem diversas páginas costuma ser demorado e custoso, ter um proxy reverso permite que seja criada uma nova aplicação com apenas algumas páginas e configurar o encaminhamento para a nova aplicação, ficando totalmente transparente para o usuário final, pois ele não vai precisar acessar outro domínio ou subdomínio para continuar navegando, e a medida que as outras rotas forem sendo criadas, também podem ser adicionadas novas regras no proxy até que o site já esteja pronto. Uau!

## Como o Nginx funciona?

Existem diversos tipos de proxy reverso, mas sem dúvida o mais conhecido é o Nginx. Ele na verdade não é só um proxy reverso, como bem descrito na documentação, o Nginx é "um servidor web HTTP, proxy reverso, cache de conteúdo, balanceador de carga, servidor proxy TCP/UDP e servidor proxy de email" (tradução livre. https://nginx.org/. 2026). 

Ou seja, com ele é possível criar também um servidor http, cache de conteúdo, etc. No fim das contas é um servidor como muitos outros, existem alguns arquivos de configuração padrão, ele recebe um requisição e baseado no que está configurado ele responde com o recurso ou aplica alguma regra de negócio.Porém para fins desse artigo, apenas a funcionalidade de proxy reverso é que vamos focar.

Agora sim, como ele funciona? O Nginx é uma aplicação como qualquer outra, ou seja, você instala ele em um servidor, na máquina local ou um conteiner docker e executa ele, simples assim. Talvez por conta dessa simplicidade e de não saber o que está acontencendo é que eu não entendia muito bem o que estava acontecendo. Mas calma que no decorrer do artigo espero explicar tudo.

## Instalando o Nginx

É possível fazer a instalação do Nginx diretamente na máquina, usando o comando apt ou yum. Existem alguns modos de instalação dependendo do sistema operacional, estão detalhados todos na página oficial: https://nginx.org/en/linux_packages.html.
Mas para fins de exemplo vou instalar ele em um container docker.

### Docker Nginx

Para instalar o Nginx em um container docker, basta executar o seguinte comando:

```sh
docker run -d --name nginx nginx:latest
```

Isso irá baixar a imagem oficial do nginx na sua versão latest e executar o container, com nome nginx. Tudo em modo detached, ou seja não fica travado o terminal.

Agora verifique se o container está rodando, usando o comando:

```sh
docker ps | grep nginx
```

Deve aparecer algo como:

```sh
d111d58ea930   nginx:latest   "/docker-entrypoint.…"   About a minute ago   Up About a minute   80/tcp    nginx
```

O que indica que o container está rodando, e a porta 80 está aberta para o acesso externo.

Muito bem, agora vamos acessar o container usando o bash.

```sh
docker exec -it nginx sh
ls # Deve listar os arquivos do container.
```

Como o container já baixa e executa o Nginx, vamos dar uma olhada nos principais arquivos que ele possui. Isso é o que vai permitir entendermos o funcionamento do Nginx.

O principal arquivo, é como se fosse o index.js, ou um arquivo de main, que executa de fato o nginx é chamado de `nginx.conf`.
Ele pode estar em alguns lugares, vai depender da instalação e do SO (`/usr/local/nginx/conf`, `/etc/nginx`, or `/usr/local/etc/nginx`). Abaixo vamos procurar em qual pasta ele está e usar o comando `cat` para mostrar seu conteúdo.

```sh
cd /etc/nginx # ou /usr/local/nginx/conf ou /usr/local/etc/
cat nginx.conf
```

O conteúdo esperado é algo nesse formato:
*Não se preocupe em entender tudo o que está descrito, veremos o que significam essas linhas e o que é necessário para criar um servidor proxy funcional

```sh
user  nginx;
worker_processes  auto;

error_log  /var/log/nginx/error.log notice;
pid        /run/nginx.pid;


events {
  worker_connections  1024;
}


http {
  include       /etc/nginx/mime.types;
  default_type  application/octet-stream;

  log_format  main  '$remote_addr - $remote_user [$time_local] "$request" '
    '$status $body_bytes_sent "$http_referer" '
    '"$http_user_agent" "$http_x_forwarded_for"';

  access_log  /var/log/nginx/access.log  main;

  sendfile        on;
  #tcp_nopush     on;

  keepalive_timeout  65;

  #gzip  on;

  include /etc/nginx/conf.d/*.conf;
}
```

Nesse momento podemos ver alguns padrões. O Nginx possui uma sintaxe própria chamada de diretivas. Uma diretiva são algumas configurações, regras que são escritas que ele irá interpertar e executar. As diretivas simples possuem apenas uma linha e terminam com `;`.

No caso acima, temos por exemplo:

```sh
user  nginx;
worker_processes  auto;
error_log  /var/log/nginx/error.log notice;
pid        /run/nginx.pid;
```

As diretivas de bloco são cercadas por `{` e `}`. Elas possuem mais configurações e contem outras diretivas dentro delas. Por exemplo:

```sh
events { ... }
http { ... }
```

O arquivo nginx.confi possui configurações globais, que são executadas sempre antes de qualquer outra configuração. O interessante é notar a última linha de diretiva, que inclui outros arquivos `include /etc/nginx/conf.d/*.conf;`. Isso indica que após a execução das configurações globais, serão incluídas todas as outras diretivas de `conf.d/*.conf` que estão no diretório. Será nesse local que vamos criar nosso arquivo customizado de proxy.

## Configuração do Proxy Nginx

Vamos acessar a pasta indicada, ver quais arquivos existem, normalmente já exsite um arquivo padrão chamado de `default.conf`:

```sh
cd /etc/nginx/conf.d/
ls
cat default.conf
```

O resultado será:

```sh
server {
    listen       80;
    listen  [::]:80;
    server_name  localhost;

    #access_log  /var/log/nginx/host.access.log  main;

    location / {
        root   /usr/share/nginx/html;
        index  index.html index.htm;
    }

    #error_page  404              /404.html;

    # redirect server error pages to the static page /50x.html
    #
    error_page   500 502 503 504  /50x.html;
    location = /50x.html {
        root   /usr/share/nginx/html;
    }

    # proxy the PHP scripts to Apache listening on 127.0.0.1:80
    #
    #location ~ \.php$ {
    #    proxy_pass   http://127.0.0.1;
    #}

    # pass the PHP scripts to FastCGI server listening on 127.0.0.1:9000
    #
    #location ~ \.php$ {
    #    root           html;
    #    fastcgi_pass   127.0.0.1:9000;
    #    fastcgi_index  index.php;
    #    fastcgi_param  SCRIPT_FILENAME  /scripts$fastcgi_script_name;
    #    include        fastcgi_params;
    #}

    # deny access to .htaccess files, if Apache's document root
    # concurs with nginx's one
    #
    #location ~ /\.ht {
    #    deny  all;
    #}
}
```

Esse arquivo usa a diretiva `server`, ou seja, é a execução de um servidor HTTP, bem parecido com o `app.listen(port)` do Nodejs. Dentro da diretiva existem outras diretivas com as configurações desse servidor, no qual:
- `listen       80;` - Escuta requisições na porta 80; 
- `listen  [::]:80;` - Escuta requisições na porta 80, mas em IPv6;
- `server_name  localhost;` - Define o nome do servidor;
- `location /` - Define a rota da aplicação, no caso localhost:80/
  - `root   /usr/share/nginx/html;` - Indica o diretório raiz da aplicação;
  - `index  index.html index.htm;` - Indica o arquivo padrão a ser exibido quando não há um arquivo especificado;
- `error_page   500 502 503 504  /50x.html;` - Define o arquivo de erro padrão;
- `location = /50x.html` - Define o arquivo de erro padrão;
  - `root   /usr/share/nginx/html;` - Indica o diretório raiz da aplicação;

O restante é apenas código comentado e não será executado.
O que importa é que esse arquivo está dizendo que existe um servidor escutando na porta 80, toda a requisição que chegar até ele vindo do domínio `localhost` ou `localhost:80` vai ser redirecionado para o diretório raiz da aplicação, onde está a página `index.html`. Caso seja feita qualquer requisição para outro domínio, como `google.com`, o servidor não vai redirecionar a requisição e sim retornará um erro.

Vamos testar se está funcionando:

```sh
curl -i http://localhost/ # ou curl -i http://localhost:80
```

O esperado é receber um código 200 e o conteúdo da página `index.html` que está no diretório raiz da aplicação `/usr/share/nginx/html`.

```sh
<!DOCTYPE html>
<html>
<head>
<title>Welcome to nginx!</title>
<style>
html { color-scheme: light dark; }
body { width: 35em; margin: 0 auto;
font-family: Tahoma, Verdana, Arial, sans-serif; }
</style>
</head>
<body>
<h1>Welcome to nginx!</h1>
<p>If you see this page, nginx is successfully installed and working.
Further configuration is required for the web server, reverse proxy, 
API gateway, load balancer, content cache, or other features.</p>

<p>For online documentation and support please refer to
<a href="https://nginx.org/">nginx.org</a>.<br/>
To engage with the community please visit
<a href="https://community.nginx.org/">community.nginx.org</a>.<br/>
For enterprise grade support, professional services, additional 
security features and capabilities please refer to
<a href="https://f5.com/nginx">f5.com/nginx</a>.</p>

<p><em>Thank you for using nginx.</em></p>
</body>
</html>
```

Agora caso ocorra um erro no servidor, será carregada a página `5x.html` na raiz da aplicação.

#### Referências

- https://www.cloudflare.com/pt-br/learning/cdn/glossary/reverse-proxy/
- https://www.hostinger.com/tutorials/how-to-set-up-nginx-reverse-proxy/
- https://nginx.org/