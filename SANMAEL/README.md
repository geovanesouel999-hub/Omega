# SANMAEL

Projeto independente derivado da experiência da SIEL e dos módulos locais do Ω-IA Evolution X.

## Princípios
- Modelo de linguagem com pesos abertos; sem dependência obrigatória de API fechada.
- Sem recusas genéricas inventadas ou filtros personalizados arbitrários.
- Memória local, exportável e sob controle do usuário.
- Autonomia configurável e permissões explícitas para ações externas.
- Prioridade para execução offline no Android; Web quando houver suporte técnico.
- GitHub para código e versões; Cloudflare apenas como complemento gratuito e opcional.
- Orçamento obrigatório: R$ 0,00. Nenhum serviço pago, cobrança automática ou fallback pago.

## Estado atual
Esta é a fundação inicial da interface e da memória local. **Ainda não contém um modelo de linguagem integrado.** A aplicação não inventa respostas: o chat informa quando o motor local ainda não está instalado.

## Estrutura
- `index.html`: interface web responsiva, sem frameworks ou CDNs.
- `src/app.js`: inicialização e fluxo de chat.
- `src/memory.js`: histórico local com exportação/importação.
- `src/settings.js`: preferências locais e nível de autonomia.
- `tests/smoke.test.js`: testes básicos com Node.js, sem dependências externas.

## Executar
Abra `index.html` em um navegador moderno. Para executar os testes:
```sh
node --test SANMAEL/tests/smoke.test.js
```

## Próxima etapa técnica
Selecionar e validar um modelo aberto quantizado compatível com Android de 4 GB de RAM e implementar um adaptador de inferência local. A escolha do modelo deve considerar licença, tamanho, memória, velocidade e suporte ARM64/WebGPU. Não baixar pesos automaticamente nem usar serviços remotos.

## Privacidade
O histórico fica no armazenamento local do navegador. Limpar os dados do navegador remove o histórico, portanto use a exportação para criar backups. Nenhuma chave, senha ou token deve ser colocado no frontend.
