<script setup lang="ts">
import { ChevronDown, Contrast, Ruler, Scan, ShieldCheck } from 'lucide-vue-next'

const tips = [
  {
    icon: Contrast,
    title: 'Contraste alto',
    text: 'Código escuro sobre fundo claro. Cores próximas ou invertidas falham em muitos leitores, e o gerador avisa quando isso acontece.'
  },
  {
    icon: Ruler,
    title: 'Tamanho certo',
    text: 'O lado do código deve ter cerca de 1/10 da distância de leitura. Em cartões e cardápios, no mínimo 2 × 2 cm. Para gráfica, use SVG.'
  },
  {
    icon: Scan,
    title: 'Margem livre',
    text: 'O espaço vazio em volta ajuda a câmera a encontrar o código. Os arquivos já saem com essa margem: não corte ao diagramar.'
  },
  {
    icon: ShieldCheck,
    title: 'Correção de erros',
    text: 'Em impressos expostos, use Q ou H: o código continua legível mesmo riscado ou sujo. Para uso em tela, M é suficiente.'
  }
] as const

const questions = [
  {
    q: 'O QR Code expira?',
    a: 'Não. É um QR Code estático: o conteúdo fica gravado no próprio desenho, sem redirecionamento por servidor. Ele funciona enquanto o link ou a informação continuar válida.'
  },
  {
    q: 'Qual formato escolher?',
    a: 'SVG para gráfica e material impresso, porque é vetorial e não perde nitidez em nenhum tamanho. PNG para telas, apresentações e documentos. JPEG e GIF existem para sistemas que só aceitam esses formatos.'
  },
  {
    q: 'Os meus dados ficam salvos em algum lugar?',
    a: 'O histórico fica só no armazenamento local deste navegador; não guardamos nada em servidor. Para desenhar a imagem, o conteúdo é enviado à API pública do goQR.me, então evite codificar informações sigilosas.'
  },
  {
    q: 'Por que existe um limite de caracteres?',
    a: 'Um QR Code tem capacidade finita, e ela diminui conforme o nível de correção de erros aumenta: vai de 2.938 bytes no nível L a 1.268 bytes no nível H. A barra abaixo do campo mostra quanto já foi usado.'
  },
  {
    q: 'Como funciona o QR Code de Wi-Fi?',
    a: 'Ele segue o formato reconhecido pelas câmeras do iPhone e do Android. Ao escanear, o celular oferece entrar na rede, sem digitar a senha. Para rede sem senha, escolha a opção “Aberta”.'
  },
  {
    q: 'Como testo se o código funciona?',
    a: 'Aponte a câmera do celular para a prévia na tela. Antes de imprimir em quantidade, teste também o arquivo impresso, no tamanho final e com a iluminação do lugar onde ele vai ficar.'
  }
] as const
</script>

<template>
  <section id="dicas" class="guide" aria-labelledby="guide-title">
    <div class="container">
      <header class="guide__header">
        <p class="eyebrow">
          Antes de imprimir
        </p>
        <h2 id="guide-title" class="guide__title display">
          Dicas
        </h2>
        <p class="guide__lead">
          Quatro cuidados para o código ser lido de primeira.
        </p>
      </header>

      <ul class="tips">
        <li v-for="tip in tips" :key="tip.title" class="tip card">
          <span class="tip__icon">
            <component :is="tip.icon" :size="20" aria-hidden="true" />
          </span>
          <h3 class="tip__title">
            {{ tip.title }}
          </h3>
          <p class="tip__text">
            {{ tip.text }}
          </p>
        </li>
      </ul>

      <h2 id="faq-title" class="faq__heading">
        Perguntas frequentes
      </h2>
      <div class="faq" aria-labelledby="faq-title">
        <details v-for="item in questions" :key="item.q" class="faq__item card">
          <summary class="faq__question">
            {{ item.q }}
            <span class="faq__toggle" aria-hidden="true">
              <ChevronDown :size="18" />
            </span>
          </summary>
          <p class="faq__answer">
            {{ item.a }}
          </p>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped>
.guide {
  margin-top: 88px;
}

.guide__header {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 20px;
  padding: 0 4px;
}

.guide__title {
  font-size: clamp(32px, 3.6vw, 44px);
}

.guide__lead {
  color: var(--text-muted);
}

.tips {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tip {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 22px;
}

.tip__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-bottom: 6px;
  border-radius: 14px;
  background: var(--accent-soft);
  color: var(--accent-text);
}

.tip__title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.tip__text {
  color: var(--text-muted);
  font-size: 14px;
  line-height: 1.6;
}

.faq__heading {
  margin: 56px 4px 16px;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.025em;
}

.faq {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.faq__item {
  border-radius: var(--radius-lg);
}

.faq__question {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 68px;
  padding: 12px 14px 12px 22px;
  border-radius: var(--radius-lg);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
  list-style: none;
  cursor: pointer;
}

.faq__question::-webkit-details-marker {
  display: none;
}

/* Round chevron button, as on the app's expandable meal cards. */
.faq__toggle {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--text-muted);
  transition: transform 220ms var(--ease-out), background-color var(--duration), color var(--duration);
}

.faq__question:hover .faq__toggle {
  background: var(--surface-hover);
  color: var(--text);
}

.faq__item[open] .faq__toggle {
  background: var(--accent-soft);
  color: var(--accent-text);
  transform: rotate(180deg);
}

.faq__answer {
  max-width: 68ch;
  padding: 0 22px 22px;
  color: var(--text-muted);
  line-height: 1.65;
}

@media (max-width: 1023px) {
  .tips {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 559px) {
  .guide {
    margin-top: 64px;
  }

  .tips {
    grid-template-columns: minmax(0, 1fr);
  }

  .tip {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    column-gap: 14px;
    row-gap: 4px;
    padding: 18px;
  }

  .tip__icon {
    grid-row: span 2;
    margin: 0;
  }

  .faq__question {
    padding-left: 18px;
    font-size: 15px;
  }

  .faq__answer {
    padding: 0 18px 18px;
  }
}
</style>
