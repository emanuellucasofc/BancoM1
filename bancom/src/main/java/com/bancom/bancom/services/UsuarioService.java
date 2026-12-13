package com.bancom.bancom.services;

import java.util.List;

import org.springframework.stereotype.Service;

import com.bancom.bancom.model.Transacao;
import com.bancom.bancom.model.Usuario;
import com.bancom.bancom.repository.UsuarioRepository;

@Service
public class UsuarioService {

    private UsuarioRepository usuarioRepository;

    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public UsuarioRepository getUsuarioRepository() {
        return usuarioRepository;
    }

    public void setUsuarioRepository(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public void deletarUsuario(int id) {
        usuarioRepository.deletar(id);
    }

    public void atualizarUsuario(Usuario usuario) {
        usuarioRepository.atualizar(usuario);
    }

    public Usuario criarUsuario(Usuario usuario) {
        if (usuario.getValor() < 0) {
            throw new IllegalArgumentException("O saldo inicial não pode ser negativo.");
        }
        Usuario criado = usuarioRepository.criar(usuario);
        String descricao = criado.getValor() > 0
                ? "Depósito inicial na abertura da conta"
                : "Abertura de conta no BancoM";
        usuarioRepository.registrarTransacao(
                criado.getId(),
                "ABERTURA",
                criado.getValor(),
                criado.getValor(),
                descricao
        );
        return criado;
    }

    public Usuario depositar(int id, long valor) {
        if (valor <= 0) {
            throw new IllegalArgumentException("O valor do depósito deve ser maior que zero.");
        }
        Usuario conta = usuarioRepository.obterPorId(id)
                .orElseThrow(() -> new IllegalArgumentException("Conta #" + id + " não encontrada."));

        long novoSaldo = conta.getValor() + valor;
        conta.setValor(novoSaldo);
        usuarioRepository.atualizar(conta);

        usuarioRepository.registrarTransacao(
                conta.getId(),
                "DEPOSITO",
                valor,
                novoSaldo,
                "Depósito recebido em conta"
        );
        return conta;
    }

    public Usuario sacar(int id, long valor) {
        if (valor <= 0) {
            throw new IllegalArgumentException("O valor do saque deve ser maior que zero.");
        }
        Usuario conta = usuarioRepository.obterPorId(id)
                .orElseThrow(() -> new IllegalArgumentException("Conta #" + id + " não encontrada."));

        if (conta.getValor() < valor) {
            throw new IllegalArgumentException("Saldo insuficiente para realizar o saque.");
        }

        long novoSaldo = conta.getValor() - valor;
        conta.setValor(novoSaldo);
        usuarioRepository.atualizar(conta);

        usuarioRepository.registrarTransacao(
                conta.getId(),
                "SAQUE",
                valor,
                novoSaldo,
                "Saque realizado na conta"
        );
        return conta;
    }

    public Usuario transferir(int origemId, int destinoId, long valor) {
        if (origemId == destinoId) {
            throw new IllegalArgumentException("A conta de destino deve ser diferente da conta de origem.");
        }
        if (valor <= 0) {
            throw new IllegalArgumentException("O valor da transferência deve ser maior que zero.");
        }

        Usuario origem = usuarioRepository.obterPorId(origemId)
                .orElseThrow(() -> new IllegalArgumentException("Conta de origem #" + origemId + " não encontrada."));
        Usuario destino = usuarioRepository.obterPorId(destinoId)
                .orElseThrow(() -> new IllegalArgumentException("Conta de destino #" + destinoId + " não encontrada."));

        if (origem.getValor() < valor) {
            throw new IllegalArgumentException("Saldo insuficiente para realizar o Pix/transferência.");
        }

        long novoSaldoOrigem = origem.getValor() - valor;
        long novoSaldoDestino = destino.getValor() + valor;

        origem.setValor(novoSaldoOrigem);
        destino.setValor(novoSaldoDestino);

        usuarioRepository.atualizar(origem);
        usuarioRepository.atualizar(destino);

        usuarioRepository.registrarTransacao(
                origem.getId(),
                "PIX_ENVIADO",
                valor,
                novoSaldoOrigem,
                "Pix enviado para " + destino.getNome() + " (Conta #" + destino.getId() + ")"
        );

        usuarioRepository.registrarTransacao(
                destino.getId(),
                "PIX_RECEBIDO",
                valor,
                novoSaldoDestino,
                "Pix recebido de " + origem.getNome() + " (Conta #" + origem.getId() + ")"
        );

        return origem;
    }

    public List<Transacao> obterExtrato(int id) {
        usuarioRepository.obterPorId(id)
                .orElseThrow(() -> new IllegalArgumentException("Conta #" + id + " não encontrada."));
        return usuarioRepository.obterExtratoPorConta(id);
    }

    public Usuario obterUsuarioPorId(int id) {
        return usuarioRepository.obterPorId(id).orElse(null);
    }

    public List<Usuario> obterTodosUsuarios() {
        return usuarioRepository.obterTodos();
    }

    public List<Usuario> buscarUsuariosPorGenero(String genero) {
        return usuarioRepository.buscarPorGenero(genero);
    }

    public List<Usuario> buscarUsuariosPorIdadeMenorQue(int idade) {
        return usuarioRepository.buscarPorIdadeMenorQue(idade);
    }

    public List<Usuario> buscarUsuariosPorIdadeMaiorQue(int idade) {
        return usuarioRepository.buscarPorIdadeMaiorQue(idade);
    }
}
