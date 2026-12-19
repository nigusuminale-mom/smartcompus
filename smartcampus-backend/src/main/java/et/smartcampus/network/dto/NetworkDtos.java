package et.smartcampus.network.dto;

import et.smartcampus.network.model.ConnectionStatus;
import et.smartcampus.profile.dto.ProfileDtos.ProfileResponse;

import java.time.Instant;
import java.util.UUID;

public final class NetworkDtos {
    private NetworkDtos() {}

    public record ConnectionResponse(
            UUID connectionId,
            ConnectionStatus status,
            ProfileResponse otherUser,
            boolean incoming,
            Instant createdAt
    ) {}
}
