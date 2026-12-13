package com.bancom.bancom.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.bancom.bancom.model.OperacaoRequest;
import com.bancom.bancom.model.Transacao;
import com.bancom.bancom.model.Usuario;
import com.bancom.bancom.services.UsuarioService;

@RequestMapping("/api/usuarios")
@RestController
public class UsuarioController {

    private UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    public UsuarioService getUsuarioService() {
        return usuarioService;
    }

    public void setUsuarioService(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    public List<Usuario> listarUsuarios(
               @RequestParam(required = false) String genero,
               @RequestParam(required = false) Integer idadeMenor,
               @RequestParam(required = false) Integer idadeMaior) {
        if (genero != null) {
            return usuarioService.buscarUsuariosPorGenero(genero);
        } else if (idadeMenor != null) {
            return usuarioService.buscarUsuariosPorIdadeMenorQue(idadeMenor);
        } else if (idadeMaior != null) {
            return usuarioService.buscarUsuariosPorIdadeMaiorQue(idadeMaior);
        } else {
            return usuarioService.obterTodosUsuarios();
        }
    }

    @PostMapping
    public String criarUsuario(@RequestBody Usuario usuario) {
        usuarioService.criarUsuario(usuario);
        return "Usuário criado com sucesso.";
    }

    @PutMapping("/{id}")
    public String atualizarUsuario(@PathVariable int id, @RequestBody Usuario usuario) {
        usuario.setId(id);
        usuarioService.atualizarUsuario(usuario);
        return "Usuário atualizado com sucesso.";
    }

    @DeleteMapping("/{id}")
    public String deletarUsuario(@PathVariable int id) {
        usuarioService.deletarUsuario(id);
        return "Usuário deletado com sucesso.";
    }

    @PostMapping("/{id}/depositos")
    public Usuario depositar(@PathVariable int id, @RequestBody OperacaoRequest operacao) {
        return usuarioService.depositar(id, operacao.getValor());
    }

    @PostMapping("/{id}/saques")
    public Usuario sacar(@PathVariable int id, @RequestBody OperacaoRequest operacao) {
        return usuarioService.sacar(id, operacao.getValor());
    }

    @PostMapping("/{id}/transferencias")
    public Usuario transferir(@PathVariable int id, @RequestBody OperacaoRequest operacao) {
        return usuarioService.transferir(id, operacao.getDestinoId(), operacao.getValor());
    }

    @GetMapping("/{id}/transacoes")
    public List<Transacao> obterExtrato(@PathVariable int id) {
        return usuarioService.obterExtrato(id);
    }

    @GetMapping("/{id}")
    public Usuario obterUsuarioPorId(@PathVariable int id) {
        return usuarioService.obterUsuarioPorId(id);
    }

    @ExceptionHandler({ IllegalArgumentException.class, RuntimeException.class })
    public ResponseEntity<String> tratarErrosDeNegocio(RuntimeException ex) {
        return ResponseEntity.badRequest().body(ex.getMessage());
    }
}
