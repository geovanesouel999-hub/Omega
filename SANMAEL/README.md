# SANMAEL

**Cloudflare Pages configurado:** https://sanmael-site.pages.dev (primeiro deploy ainda pendente).  
A inferência continua local no aparelho e exige o llama.cpp iniciado no Termux.

Assistente local-first, independente da SIEL, com memória local e modelo aberto.

## Modelo integrado

- **Modelo:** Qwen3-0.6B Instruct, convertido para GGUF pelo projeto ggml-org.
- **Quantização:** Q4_0.
- **Arquivo:** `Qwen3-0.6B-Q4_0.gguf` (aprox. 429 MB).
- **Licença do modelo:** Apache-2.0.
- **Runtime:** llama.cpp.
- **API:** servidor OpenAI-compatible em loopback (`127.0.0.1`).
- **Custo:** R$ 0,00; sem API paga, chave, Worker ou chamada remota de inferência.

O modelo é pequeno para caber melhor em aparelhos limitados. Isso implica qualidade e capacidade inferiores às de modelos maiores. O arquivo de pesos é baixado diretamente do Hugging Face e não é versionado no Git.

Fontes oficiais:
- Modelo e licença: https://huggingface.co/Qwen/Qwen3-0.6B
- Conversão GGUF e arquivo Q4_0: https://huggingface.co/ggml-org/Qwen3-0.6B-GGUF
- Runtime e suporte Android/Termux: https://github.com/ggml-org/llama.cpp/blob/master/docs/android.md

## Instalação no Android com Termux

Use Termux de fonte confiável. O primeiro preparo exige internet e espaço livre para o código-fonte, compilação e modelo.

### 1. Instalar ferramentas

```sh
pkg update
pkg install git cmake clang make curl python libandroid-spawn
```

### 2. Baixar o repositório SANMAEL

```sh
git clone -b sanmael/bootstrap --single-branch https://github.com/geovanesouel999-hub/Omega.git
cd Omega/SANMAEL
```

### 3. Baixar os pesos do modelo

```sh
bash scripts/download-model.sh
```

O download tem aproximadamente 429 MB. Ele é feito somente quando você executa o script. Depois de salvo no aparelho, a inferência não precisa de internet.

### 4. Compilar llama.cpp

```sh
cd "$HOME"
git clone https://github.com/ggml-org/llama.cpp.git
cd llama.cpp
cmake -B build -DCMAKE_BUILD_TYPE=Release -DGGML_OPENMP=OFF -DGGML_LLAMAFILE=OFF -DLLAMA_OPENSSL=OFF
cmake --build build --target llama-server -j 2
```

A compilação no próprio celular pode demorar e consumir bastante RAM e armazenamento. Se o Android encerrar o processo, feche outros aplicativos e tente novamente com menos processos paralelos.

### 5. Iniciar o modelo local

Em uma sessão do Termux:

```sh
cd "$HOME/Omega/SANMAEL"
bash scripts/start-local-model.sh
```

O servidor escuta somente em `127.0.0.1:8080`; não o exponha à rede local ou à internet.

### 6. Abrir a interface local

Em outra sessão do Termux:

```sh
cd "$HOME/Omega"
python -m http.server 8000 --bind 127.0.0.1
```

Abra no navegador do mesmo aparelho:

`http://127.0.0.1:8000/SANMAEL/`

Mantenha as duas sessões do Termux ativas. A interface consulta somente o servidor local. Não use o endereço público do Pages para este modo HTTP local.

## Ajustes para aparelhos com 4 GB de RAM

A configuração inicial usa contexto de 2.048 tokens e quatro threads. O GGUF ocupa cerca de 429 MB em armazenamento, mas a inferência consome RAM adicional para pesos, contexto, buffers e runtime. Feche aplicativos pesados. Se houver encerramentos, reduza o contexto para 1.024 tokens e threads para 2.

O Qwen3-0.6B é um ponto de partida, não uma promessa de desempenho ou qualidade comparável a modelos grandes. O funcionamento e a velocidade precisam ser medidos no aparelho real.

## Estado do projeto

- Interface web: implementada.
- Memória local e backup: implementados.
- Adaptador de inferência local: implementado para a API do llama.cpp.
- Manifesto e download explícito do GGUF: implementados.
- Runtime compilado no Android: requer instalação local.
- Pesos do modelo: não incluídos no Git; download manual de aproximadamente 429 MB.
- Teste real no Galaxy A16: pendente.
- APK Android nativo: ainda não implementado.

## Privacidade e segurança

- As mensagens ficam no armazenamento local do navegador, se a memória estiver ativada.
- A inferência é enviada apenas para `127.0.0.1`.
- Ferramentas externas e autonomia de execução continuam desativadas.
- Nunca coloque tokens, senhas ou chaves no frontend.
- Exporte a memória antes de limpar os dados do navegador.
