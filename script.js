"use strict";

// Cada página compartilha este arquivo e ativa apenas a interação que contém.
const contato = document.querySelector("#contato");
if (contato) {
  const campos = [...contato.querySelectorAll("input, textarea")];
  const aviso = document.querySelector("#aviso");

  function mostrarErro(campo, texto) {
    document.getElementById("erro-" + campo.id).textContent = texto;
    campo.setAttribute("aria-invalid", String(Boolean(texto)));
  }

  contato.addEventListener("input", (evento) => {
    mostrarErro(evento.target, "");
    aviso.textContent = "";
  });

  contato.addEventListener("submit", (evento) => {
    evento.preventDefault();
    let primeiroInvalido;
    for (const campo of campos) {
      const valor = campo.value.trim();
      let erro = "";
      if (!valor) {
        erro = { nome: "Escreva seu nome.", email: "Informe seu e-mail.", mensagem: "Escreva uma mensagem." }[campo.id];
      } else if (campo.type === "email" && (campo.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor))) {
        erro = "Use um e-mail no formato nome@dominio.com.";
      }
      mostrarErro(campo, erro);
      if (erro && !primeiroInvalido) primeiroInvalido = campo;
    }
    if (primeiroInvalido) {
      aviso.textContent = "Revise os campos indicados.";
      primeiroInvalido.focus();
      return;
    }
    // A atividade pede uma simulação local. Não há transmissão ou armazenamento.
    contato.reset();
    aviso.textContent = "Mensagem enviada com sucesso na simulação!";
  });
}

const pedidos = document.querySelector("#pedidos");
if (pedidos) {
  const valores = document.querySelector("#valores");
  const erro = document.querySelector("#erro-valores");
  const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const indicadores = ["total", "media", "mediana"];

  function limparResultado() {
    document.querySelector("#quantidade").textContent = "";
    for (const id of indicadores) document.getElementById(id).textContent = "—";
  }

  function calcular() {
    const centavos = [];
    let soma = 0;
    erro.textContent = "";
    valores.setAttribute("aria-invalid", "false");
    const linhas = valores.value.split(/\r?\n/);
    for (const [indice, linha] of linhas.entries()) {
      if (!linha.trim()) continue;
      // Aceita o padrão brasileiro (1.234,56) e calcula a soma em centavos inteiros.
      const valor = linha.trim();
      if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(valor)) {
        erro.textContent = "Confira a linha " + (indice + 1) + ". Use um valor como 35,90.";
        break;
      }
      const [reais, fracao = ""] = valor.replaceAll(".", "").split(",");
      const quantia = Number(reais + fracao.padEnd(2, "0"));
      if (!Number.isSafeInteger(soma + quantia)) {
        erro.textContent = "O total excede a precisão disponível. Reduza os valores.";
        break;
      }
      soma += quantia;
      centavos.push(quantia);
    }
    if (!centavos.length && !erro.textContent) erro.textContent = "Inclua ao menos um pedido.";
    if (erro.textContent) {
      valores.setAttribute("aria-invalid", "true");
      limparResultado();
      return;
    }
    centavos.sort((a, b) => a - b);
    const tamanho = centavos.length;
    const meio = Math.floor(tamanho / 2);
    const mediana = tamanho % 2 ? centavos[meio] : (centavos[meio - 1] + centavos[meio]) / 2;
    document.querySelector("#quantidade").textContent = tamanho + (tamanho === 1 ? " pedido analisado" : " pedidos analisados");
    document.querySelector("#total").textContent = moeda.format(soma / 100);
    document.querySelector("#media").textContent = moeda.format(soma / tamanho / 100);
    document.querySelector("#mediana").textContent = moeda.format(mediana / 100);
  }
  pedidos.addEventListener("submit", (evento) => {
    evento.preventDefault();
    calcular();
    if (erro.textContent) valores.focus();
  });
  valores.addEventListener("input", () => {
    limparResultado();
    erro.textContent = "";
    valores.setAttribute("aria-invalid", "false");
  });
  calcular();
}

const somaEscolhida = document.querySelector("#soma");
if (somaEscolhida) {
  function atualizarMatriz() {
    const alvo = Number(somaEscolhida.value);
    let pares = 0;
    // Cada célula do corpo representa um par ordenado, igualmente provável.
    for (const celula of document.querySelectorAll(".matrix tbody td")) {
      const coincide = Number(celula.textContent) === alvo;
      celula.classList.toggle("hit", coincide);
      if (coincide) pares += 1;
    }
    const percentual = (pares / 36).toLocaleString("pt-BR", { style: "percent", maximumFractionDigits: 2 });
    document.querySelector("#alvo").textContent = alvo;
    const contagem = pares === 1 ? "1 par entre 36" : pares + " pares entre 36";
    document.querySelector("#chance").textContent = contagem + ". Probabilidade de obter " + alvo + " = " + percentual + ".";
  }
  somaEscolhida.addEventListener("change", atualizarMatriz);
  atualizarMatriz();
}
