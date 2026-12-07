package com.library.manager.controller;

import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;  //uniform resource identifier


/** Builds the Location header of a 201 response: current URL + "/{id}". Shared by all controllers. */
final class LocationHeader {

    private LocationHeader() {
    }

    static URI forId(Long id) {
        return ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").buildAndExpand(id).toUri();
    }
}

