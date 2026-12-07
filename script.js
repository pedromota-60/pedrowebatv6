const formulario = document.getElementById('form-pedido');
const nome = document.getElementById('nome');
const telefone = document.getElementById('telefone');
const lanche = document.getElementById('lanche');
const quantidade = document.getElementById('quantidade');
const pimenta = document.getElementById('pimenta');
const valorPimenta = document.getElementById('valor-pimenta');
const horario = document.getElementById('horario');
const observacoes = document.getElementById('observacoes');

const mensagens = document.getElementById('mensagens');
const listaPedidos = document.getElementById('lista-pedidos');
const contador = document.getElementById('contador');
const totalGeral = document.getElementById('total-geral');
const botaoLimpar = document.getElementById('btn-limpar');

const formatoMoeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});

function obterRadioMarcado(nomeDoGrupo) {
  const opcoes = document.querySelectorAll(
    'input[name="' + nomeDoGrupo + '"]'
  );

  for (const opcao of opcoes) {
    if (opcao.checked) {
      return opcao;
    }
  }

  return null;
}

function obterAdicionais() {
  const marcados = document.querySelectorAll(
    'input[name="adicional"]:checked'
  );

  const nomes = [];
  let soma = 0;

  marcados.forEach(function (item) {
    nomes.push(item.value);
    soma = soma + Number(item.dataset.preco);
  });

  return {
    nomes: nomes,
    soma: soma
  };
}

unction limparErros() {
  mensagens.replaceChildren();

  document.querySelectorAll('.campo.erro').forEach(function (campo) {
    campo.classList.remove('erro');
  });
}

function mostrarErro(campo, mensagem) {
  campo.classList.add('erro');

  const paragrafo = document.createElement('p');
  paragrafo.textContent = mensagem;

  mensagens.appendChild(paragrafo);
}

function validarFormulario() {
  limparErros();

  let valido = true;

  if (nome.value.trim() === '') {
    mostrarErro(
      nome.closest('.campo'),
      'Informe o nome do cliente.'
    );
    valido = false;
  }

  if (lanche.value === '') {
    mostrarErro(
      lanche.closest('.campo'),
      'Selecione um lanche.'
    );
    valido = false;
  }

  if (obterRadioMarcado('tamanho') === null) {
    mostrarErro(
      document.querySelector('input[name="tamanho"]').closest('fieldset'),
      'Escolha o tamanho do lanche.'
    );
    valido = false;
  }

  if (obterRadioMarcado('entrega') === null) {
    mostrarErro(
      document.querySelector('input[name="entrega"]').closest('fieldset'),
      'Escolha retirada ou delivery.'
    );
    valido = false;
  }

  if (horario.value === '') {
    mostrarErro(
      horario.closest('.campo'),
      'Informe o horário do pedido.'
    );
    valido = false;
  }

  const qtd = Number(quantidade.value);

  if (!Number.isInteger(qtd) || qtd < 1 || qtd > 10) {
    mostrarErro(
      quantidade.closest('.campo'),
      'A quantidade deve ser entre 1 e 10.'
    );
    valido = false;
  }

  return valido;
}

function atualizarResumo() {
  const cartoes = document.querySelectorAll('.card-pedido');

  let total = 0;

  cartoes.forEach(function (cartao) {
    total = total + Number(cartao.dataset.subtotal);
  });

  const quantidadePedidos = cartoes.length;

  if (quantidadePedidos === 0) {
    contador.textContent = 'Nenhum pedido registrado';
  } else {
    contador.textContent =
      quantidadePedidos +
      (quantidadePedidos === 1
        ? ' pedido registrado'
        : ' pedidos registrados');
  }

  totalGeral.textContent = formatoMoeda.format(total);

  const estadoVazio = listaPedidos.querySelector('.estado-vazio');

  if (quantidadePedidos === 0 && estadoVazio === null) {
    const vazio = document.createElement('div');
    vazio.classList.add('estado-vazio');

    const icone = document.createElement('span');
    icone.textContent = '🧾';

    const texto = document.createElement('p');
    texto.textContent = 'Os pedidos adicionados aparecerão aqui.';

    vazio.appendChild(icone);
    vazio.appendChild(texto);

    listaPedidos.appendChild(vazio);

  } else if (quantidadePedidos > 0 && estadoVazio !== null) {
    estadoVazio.remove();
  }
}

function criarParagrafo(texto) {
  const paragrafo = document.createElement('p');
  paragrafo.textContent = texto;

  return paragrafo;
}

function criarCartao(dados) {
  const cartao = document.createElement('article');

  cartao.classList.add('card-pedido');
  cartao.dataset.subtotal = String(dados.subtotal);

  const titulo = document.createElement('h3');

  titulo.textContent =
    dados.nome + ' — ' +
    dados.lanche + ' (' +
    dados.tamanho.value + ')';

  cartao.appendChild(titulo);

  const telefoneTexto = dados.telefone
    ? ' | Tel.: ' + dados.telefone
    : '';

  const tipoEntrega =
    dados.entrega.value === 'Delivery'
      ? 'Delivery'
      : 'Retirada';

  cartao.appendChild(
    criarParagrafo(
      'Qtd: ' + dados.quantidade +
      ' | ' + tipoEntrega +
      ' às ' + dados.horario +
      telefoneTexto
    )
  );

  cartao.appendChild(
    criarParagrafo('Pimenta: ' + dados.pimenta + '/5')
  );

  if (dados.adicionais.nomes.length > 0) {
    const ul = document.createElement('ul');

    dados.adicionais.nomes.forEach(function (nomeAdicional) {
      const li = document.createElement('li');

      li.textContent = nomeAdicional;

      ul.appendChild(li);
    });

    cartao.appendChild(ul);
  }

  if (dados.observacoes.trim() !== '') {
    cartao.appendChild(
      criarParagrafo('Obs.: ' + dados.observacoes.trim())
    );
  }

  const paragrafoSubtotal = criarParagrafo(
    'Subtotal: ' + formatoMoeda.format(dados.subtotal)
  );

  paragrafoSubtotal.classList.add('subtotal');

  cartao.appendChild(paragrafoSubtotal);

  const acoes = document.createElement('div');
  acoes.classList.add('acoes-cartao');

  const botaoPronto = document.createElement('button');

  botaoPronto.type = 'button';
  botaoPronto.classList.add('btn-pronto');
  botaoPronto.textContent = '✓ Pronto';

  botaoPronto.addEventListener('click', function () {
    cartao.classList.toggle('entregue');

    botaoPronto.textContent =
      cartao.classList.contains('entregue')
        ? '↶ Desmarcar pronto'
        : '✓ Pronto';
  });

  const botaoRemover = document.createElement('button');

  botaoRemover.type = 'button';
  botaoRemover.classList.add('btn-remover');
  botaoRemover.textContent = 'Remover';

  botaoRemover.addEventListener('click', function () {
    cartao.remove();

    atualizarResumo();
  });

  acoes.appendChild(botaoPronto);
  acoes.appendChild(botaoRemover);

  cartao.appendChild(acoes);

  return cartao;
}

function limparFormulario() {
  formulario.reset();

  valorPimenta.textContent = pimenta.value;

  limparErros();

  nome.focus();
}

pimenta.addEventListener('input', function () {
  valorPimenta.textContent = pimenta.value;
});

formulario.addEventListener('submit', function (evento) {
  evento.preventDefault();

  if (!validarFormulario()) {
    return;
  }

  const tamanho = obterRadioMarcado('tamanho');
  const entrega = obterRadioMarcado('entrega');

  const adicionais = obterAdicionais();

  const opcaoEscolhida = lanche.options[lanche.selectedIndex];

  const precoLanche = Number(
    opcaoEscolhida.dataset.preco
  );

  const precoTamanho = Number(
    tamanho.dataset.preco
  );

  const qtd = Number(quantidade.value);

  const subtotal =
    (precoLanche + precoTamanho + adicionais.soma) * qtd;

  const dadosPedido = {
    nome: nome.value.trim(),
    telefone: telefone.value.trim(),
    lanche: lanche.value,
    tamanho: tamanho,
    quantidade: qtd,
    adicionais: adicionais,
    pimenta: pimenta.value,
    entrega: entrega,
    horario: horario.value,
    observacoes: observacoes.value,
    subtotal: subtotal
  };

  const cartao = criarCartao(dadosPedido);

  listaPedidos.appendChild(cartao);

  atualizarResumo();

  limparFormulario();
});

botaoLimpar.addEventListener('click', function () {
  limparFormulario();
});

atualizarResumo();