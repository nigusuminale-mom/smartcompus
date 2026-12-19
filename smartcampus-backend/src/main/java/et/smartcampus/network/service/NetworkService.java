package et.smartcampus.network.service;

import et.smartcampus.common.exception.BadRequestException;
import et.smartcampus.common.exception.ForbiddenException;
import et.smartcampus.common.exception.ResourceNotFoundException;
import et.smartcampus.network.dto.NetworkDtos.ConnectionResponse;
import et.smartcampus.network.model.Connection;
import et.smartcampus.network.model.ConnectionStatus;
import et.smartcampus.network.model.Follow;
import et.smartcampus.network.repository.ConnectionRepository;
import et.smartcampus.network.repository.FollowRepository;
import et.smartcampus.profile.repository.StudentProfileRepository;
import et.smartcampus.profile.service.ProfileService;
import et.smartcampus.user.model.User;
import et.smartcampus.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class NetworkService {

    private final ConnectionRepository connectionRepository;
    private final FollowRepository followRepository;
    private final UserRepository userRepository;
    private final StudentProfileRepository profileRepository;
    private final ProfileService profileService;

    @Transactional
    public ConnectionResponse sendRequest(UUID requesterId, UUID recipientId) {
        if (requesterId.equals(recipientId)) {
            throw new BadRequestException("You cannot connect with yourself.");
        }
        if (connectionRepository.findBetween(requesterId, recipientId).isPresent()) {
            throw new BadRequestException("A connection or pending request already exists.");
        }

        User requester = userRepository.findById(requesterId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        User recipient = userRepository.findById(recipientId)
                .orElseThrow(() -> new ResourceNotFoundException("Target user not found"));

        Connection conn = Connection.builder()
                .requester(requester)
                .recipient(recipient)
                .status(ConnectionStatus.PENDING)
                .build();
        conn = connectionRepository.save(conn);
        return toResponse(conn, requesterId);
    }

    @Transactional
    public ConnectionResponse acceptRequest(UUID userId, UUID connectionId) {
        Connection conn = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection request not found"));
        if (!conn.getRecipient().getId().equals(userId)) {
            throw new ForbiddenException("Only the recipient can accept this request.");
        }
        if (conn.getStatus() != ConnectionStatus.PENDING) {
            throw new BadRequestException("Connection request is no longer pending.");
        }
        conn.setStatus(ConnectionStatus.ACCEPTED);
        connectionRepository.save(conn);

        incrementConnectionCount(conn.getRequester().getId(), 1);
        incrementConnectionCount(conn.getRecipient().getId(), 1);

        return toResponse(conn, userId);
    }

    @Transactional
    public void rejectRequest(UUID userId, UUID connectionId) {
        Connection conn = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection request not found"));
        if (!conn.getRecipient().getId().equals(userId) && !conn.getRequester().getId().equals(userId)) {
            throw new ForbiddenException("Not authorized to modify this connection.");
        }
        conn.setStatus(ConnectionStatus.REJECTED);
        connectionRepository.save(conn);
    }

    @Transactional(readOnly = true)
    public List<ConnectionResponse> getConnections(UUID userId) {
        return connectionRepository.findByUserAndStatus(userId, ConnectionStatus.ACCEPTED).stream()
                .map(c -> toResponse(c, userId))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ConnectionResponse> getIncomingPending(UUID userId) {
        return connectionRepository.findIncomingPending(userId).stream()
                .map(c -> toResponse(c, userId))
                .toList();
    }

    @Transactional
    public void follow(UUID followerId, UUID targetUserId) {
        if (followerId.equals(targetUserId)) {
            throw new BadRequestException("You cannot follow yourself.");
        }
        if (!followRepository.existsByFollowerIdAndFollowingId(followerId, targetUserId)) {
            followRepository.save(new Follow(followerId, targetUserId, null));
        }
    }

    @Transactional
    public void unfollow(UUID followerId, UUID targetUserId) {
        followRepository.deleteByFollowerIdAndFollowingId(followerId, targetUserId);
    }

    private void incrementConnectionCount(UUID userId, int delta) {
        profileRepository.findByUserId(userId).ifPresent(p -> {
            p.setConnectionCount(Math.max(0, p.getConnectionCount() + delta));
            profileRepository.save(p);
        });
    }

    private ConnectionResponse toResponse(Connection c, UUID viewerId) {
        boolean incoming = c.getRecipient().getId().equals(viewerId);
        UUID otherId = incoming ? c.getRequester().getId() : c.getRecipient().getId();
        var otherProfile = profileService.getProfile(otherId, viewerId);
        return new ConnectionResponse(c.getId(), c.getStatus(), otherProfile, incoming, c.getCreatedAt());
    }
}
