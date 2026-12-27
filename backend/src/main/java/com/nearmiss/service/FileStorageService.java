package com.nearmiss.service;

import com.nearmiss.exception.BadRequestException;
import com.nearmiss.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.*;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final long MAX_FILE_SIZE = 5L * 1024 * 1024; // 5 MB
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png", "image/webp"
    );
    private static final Map<String, String> EXTENSION_MAP = Map.of(
            "image/jpeg", ".jpg",
            "image/jpg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp"
    );

    private final Path uploadRoot;

    public FileStorageService(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadRoot);
            Files.createDirectories(this.uploadRoot.resolve("seed"));
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize upload storage directory.", ex);
        }
    }

    public StoredFile storeImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Image file cannot be empty.");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new BadRequestException("Image size must not exceed 5 MB.");
        }

        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase() : "";
        if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new BadRequestException("Only JPEG, PNG, and WebP images are permitted.");
        }

        validateImageMagicBytes(file, contentType);

        String ext = EXTENSION_MAP.getOrDefault(contentType, ".jpg");
        String storedName = UUID.randomUUID() + ext;
        Path target = this.uploadRoot.resolve(storedName).normalize();
        if (!target.startsWith(this.uploadRoot)) {
            throw new BadRequestException("Invalid file destination.");
        }

        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded image.", ex);
        }

        String rawOriginal = file.getOriginalFilename() != null ? file.getOriginalFilename() : storedName;
        String safeOriginal = Paths.get(rawOriginal).getFileName().toString().replaceAll("[^a-zA-Z0-9._-]", "_");
        if (safeOriginal.length() > 180) {
            safeOriginal = safeOriginal.substring(safeOriginal.length() - 180);
        }

        return new StoredFile(storedName, safeOriginal, contentType, file.getSize(), storedName);
    }

    public Resource loadAsResource(String filename) {
        if (filename == null || filename.isBlank() || filename.contains("..")) {
            throw new ResourceNotFoundException("Image file not found.");
        }
        Path candidate = this.uploadRoot.resolve(filename).normalize();
        if (!candidate.startsWith(this.uploadRoot)) {
            throw new ResourceNotFoundException("Image file not found.");
        }
        if (!Files.exists(candidate)) {
            Path seedCandidate = this.uploadRoot.resolve("seed").resolve(filename).normalize();
            if (seedCandidate.startsWith(this.uploadRoot) && Files.exists(seedCandidate)) {
                candidate = seedCandidate;
            } else {
                throw new ResourceNotFoundException("Image file not found.");
            }
        }
        try {
            Resource resource = new UrlResource(candidate.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResourceNotFoundException("Image file not readable.");
            }
            return resource;
        } catch (MalformedURLException ex) {
            throw new ResourceNotFoundException("Image file not found.");
        }
    }

    public String detectContentType(String filename) {
        String lower = filename.toLowerCase();
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".webp")) return "image/webp";
        return "image/jpeg";
    }

    public boolean seedFileExists(String seedName) {
        return Files.exists(this.uploadRoot.resolve("seed").resolve(seedName));
    }

    public long seedFileSize(String seedName) {
        try {
            return Files.size(this.uploadRoot.resolve("seed").resolve(seedName));
        } catch (IOException ex) {
            return 0L;
        }
    }

    private void validateImageMagicBytes(MultipartFile file, String contentType) {
        byte[] header = new byte[12];
        try (InputStream in = file.getInputStream()) {
            int read = in.read(header);
            if (read < 4) {
                throw new BadRequestException("File content is not a valid image.");
            }
        } catch (IOException ex) {
            throw new BadRequestException("Unable to inspect uploaded image.");
        }

        boolean isJpeg = (header[0] & 0xFF) == 0xFF && (header[1] & 0xFF) == 0xD8 && (header[2] & 0xFF) == 0xFF;
        boolean isPng = (header[0] & 0xFF) == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47;
        boolean isWebp = header[0] == 'R' && header[1] == 'I' && header[2] == 'F' && header[3] == 'F'
                && header[8] == 'W' && header[9] == 'E' && header[10] == 'B' && header[11] == 'P';

        if (!isJpeg && !isPng && !isWebp) {
            throw new BadRequestException("Uploaded file signature does not match a valid JPEG, PNG, or WebP image.");
        }
        if ((contentType.equals("image/png") && !isPng)
                || ((contentType.equals("image/jpeg") || contentType.equals("image/jpg")) && !isJpeg)
                || (contentType.equals("image/webp") && !isWebp)) {
            throw new BadRequestException("Uploaded file extension/MIME type does not match its image content.");
        }
    }

    public record StoredFile(
            String fileName,
            String originalName,
            String contentType,
            Long fileSize,
            String relativePath
    ) {}
}
