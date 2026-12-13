package com.bancom.bancom.repository;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Repository;

import com.bancom.bancom.model.Transacao;
import com.bancom.bancom.model.Usuario;

@Repository
public class UsuarioRepository {

    private static final DateTimeFormatter FORMATADOR_DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    private List<Usuario> usuarios = new ArrayList<Usuario>();
    private List<Transacao> transacoes = new ArrayList<Transacao>();
    private int ultimoId = 0;
    private int ultimoTransacaoId = 0;

    public Optional<Usuario> obterPorId(int id) {
        return usuarios.stream()
                .filter(usuario -> usuario.getId() == id)
                .findFirst();
    }

    public List<Usuario> obterTodos() {
        return usuarios;
    }

    public Usuario criar(Usuario usuario) {
        ultimoId++;
        usuario.setId(ultimoId);
        usuarios.add(usuario);
        return usuario;
    }

    public Usuario atualizar(Usuario usuario) {
        Optional<Usuario> usuarioExistente = obterPorId(usuario.getId());
        if (usuarioExistente.isPresent()) {
            int indice = usuarios.indexOf(usuarioExistente.get());
            usuarios.set(indice, usuario);
            return usuario;
        } else {
            throw new RuntimeException("Usuário não encontrado");
        }
    }

    public void deletar(int id) {
        Optional<Usuario> usuarioExistente = obterPorId(id);
        if (usuarioExistente.isPresent()) {
            usuarios.remove(usuarioExistente.get());
            transacoes.removeIf(t -> t.getContaId() == id);
        } else {
            throw new RuntimeException("Usuário não encontrado");
        }
    }

    public Transacao registrarTransacao(int contaId, String tipo, long valor, long saldoApos, String descricao) {
        ultimoTransacaoId++;
        Transacao t = new Transacao();
        t.setId(ultimoTransacaoId);
        t.setContaId(contaId);
        t.setTipo(tipo);
        t.setValor(valor);
        t.setSaldoApos(saldoApos);
        t.setDescricao(descricao);
        t.setDataHora(LocalDateTime.now().format(FORMATADOR_DATA));
        transacoes.add(t);
        return t;
    }

    public List<Transacao> obterExtratoPorConta(int contaId) {
        List<Transacao> lista = transacoes.stream()
                .filter(t -> t.getContaId() == contaId)
                .collect(Collectors.toList());
        Collections.reverse(lista);
        return lista;
    }

    public List<Usuario> buscarPorGenero(String genero) {
        return usuarios.stream()
                .filter(usuario -> usuario.getGenero() != null && usuario.getGenero().equalsIgnoreCase(genero))
                .collect(Collectors.toList());
    }

    public List<Usuario> buscarPorIdade(int idade) {
        return usuarios.stream()
                .filter(usuario -> usuario.getIdade() == idade)
                .collect(Collectors.toList());
    }

    public List<Usuario> buscarPorValor(long valor) {
        return usuarios.stream()
                .filter(usuario -> usuario.getValor() == valor)
                .collect(Collectors.toList());
    }

    public List<Usuario> buscarPorNome(String nome) {
        return usuarios.stream()
                .filter(usuario -> usuario.getNome() != null && usuario.getNome().equalsIgnoreCase(nome))
                .collect(Collectors.toList());
    }

    public List<Usuario> buscarPorIdadeMaiorQue(int idade) {
        return usuarios.stream()
                .filter(usuario -> usuario.getIdade() > idade)
                .collect(Collectors.toList());
    }

    public List<Usuario> buscarPorIdadeMenorQue(int idade) {
        return usuarios.stream()
                .filter(usuario -> usuario.getIdade() < idade)
                .collect(Collectors.toList());
    }
}
