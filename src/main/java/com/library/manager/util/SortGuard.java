package com.library.manager.util;

import com.library.manager.exception.ErrorCode;
import com.library.manager.exception.InvalidRequestException;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.Set;
import java.util.TreeSet;

/**
 * Only lets clients sort on fields we chose. Without this, ?sort=anything gives a 500,
 * and ?sort=loans would sort through an association and run a heavy query.
 */
public final class SortGuard {

    private SortGuard() {
    }

    public static void requireAllowed(Pageable pageable, Set<String> allowedFields) {
        for (Sort.Order order : pageable.getSort()) {
            if (!allowedFields.contains(order.getProperty())) {
                throw new InvalidRequestException(ErrorCode.INVALID_SORT_FIELD,
                        "Cannot sort by '" + order.getProperty() + "'. Allowed fields: " + new TreeSet<>(allowedFields));
            }
        }
    }
}
