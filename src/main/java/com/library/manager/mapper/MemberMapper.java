package com.library.manager.mapper;

import com.library.manager.dto.response.MemberResponse;
import com.library.manager.entity.Member;
import org.springframework.stereotype.Component;

@Component
public class MemberMapper {

    public MemberResponse toResponse(Member member) {
        return new MemberResponse(
                member.getId(),
                member.getName(),
                member.getEmail(),
                member.getPhone(),
                member.getStatus(),
                member.getCreatedAt(),
                member.getUpdatedAt());
    }
}