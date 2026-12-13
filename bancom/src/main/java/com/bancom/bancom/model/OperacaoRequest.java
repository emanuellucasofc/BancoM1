package com.bancom.bancom.model;

public class OperacaoRequest {

    private long valor;
    private int destinoId;

    public OperacaoRequest() {
    }

    public long getValor() {
        return valor;
    }

    public void setValor(long valor) {
        this.valor = valor;
    }

    public int getDestinoId() {
        return destinoId;
    }

    public void setDestinoId(int destinoId) {
        this.destinoId = destinoId;
    }
}

