package com.library.manager.exception;

public class ResourceNotFoundException extends ApiException {

    public ResourceNotFoundException(String resource, Long id) {
        super(ErrorCode.RESOURCE_NOT_FOUND, resource + " with id " + id + " was not found");
    }
}