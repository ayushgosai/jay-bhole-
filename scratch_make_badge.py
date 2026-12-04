import os
from PIL import Image, ImageDraw, ImageFilter

def create_badge():
    base_emblem_path = "Glossy Blue and Gold Driver Emblem.png"
    if not os.path.exists(base_emblem_path):
        base_emblem_path = "public/logo.png"

    emblem = Image.open(base_emblem_path).convert("RGBA")

    # Dimensions
    W, H = 960, 560
    radius = 80
    border_width = 12

    # High-resolution super-sampling 2x for ultra smooth edges
    SCALE = 2
    sW, sH = W * SCALE, H * SCALE
    s_radius = radius * SCALE
    s_border = border_width * SCALE

    # Create canvas with transparent background
    canvas = Image.new("RGBA", (sW, sH), (0, 0, 0, 0))

    # Mask for rounded rectangle
    mask = Image.new("L", (sW, sH), 0)
    mask_draw = ImageDraw.Draw(mask)
    margin = 8 * SCALE
    box = [margin, margin, sW - margin, sH - margin]
    mask_draw.rounded_rectangle(box, radius=s_radius, fill=255)

    # Chassis background (gradient from dark navy #0B2545 to midnight #030a16)
    bg = Image.new("RGBA", (sW, sH), (0, 0, 0, 0))
    bg_draw = ImageDraw.Draw(bg)

    # Draw gradient lines
    top_color = (11, 37, 69, 255)       # #0B2545
    bottom_color = (3, 10, 22, 255)     # #030A16
    for y in range(sH):
        t = y / sH
        r = int(top_color[0] * (1 - t) + bottom_color[0] * t)
        g = int(top_color[1] * (1 - t) + bottom_color[1] * t)
        b = int(top_color[2] * (1 - t) + bottom_color[2] * t)
        bg_draw.line([(0, y), (sW, y)], fill=(r, g, b, 255))

    # Apply mask to background
    canvas.paste(bg, (0, 0), mask=mask)

    # Draw golden border
    draw = ImageDraw.Draw(canvas)
    gold = (251, 191, 36, 255)         # #FBBF24
    gold_highlight = (254, 240, 138, 255) # #FEF08A
    dark_gold = (217, 119, 6, 255)      # #D97706

    draw.rounded_rectangle(box, radius=s_radius, outline=gold, width=s_border)

    # Inner subtle rim
    inner_box = [box[0] + s_border + 2, box[1] + s_border + 2, box[2] - s_border - 2, box[3] - s_border - 2]
    draw.rounded_rectangle(inner_box, radius=max(10, s_radius - s_border), outline=(255, 255, 255, 35), width=2*SCALE)

    # 4 Golden Rivets (screws) in 4 corners
    rivet_margin = 65 * SCALE
    rivet_r = 22 * SCALE
    rivet_positions = [
        (margin + rivet_margin, margin + rivet_margin),
        (sW - margin - rivet_margin, margin + rivet_margin),
        (margin + rivet_margin, sH - margin - rivet_margin),
        (sW - margin - rivet_margin, sH - margin - rivet_margin),
    ]

    for rx, ry in rivet_positions:
        # Glow around rivet
        glow_layer = Image.new("RGBA", (sW, sH), (0, 0, 0, 0))
        glow_draw = ImageDraw.Draw(glow_layer)
        glow_draw.ellipse([rx - rivet_r - 12*SCALE, ry - rivet_r - 12*SCALE, rx + rivet_r + 12*SCALE, ry + rivet_r + 12*SCALE], fill=(251, 191, 36, 120))
        glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(10*SCALE))
        canvas = Image.alpha_composite(canvas, glow_layer)
        draw = ImageDraw.Draw(canvas)

        # Outer rivet base
        draw.ellipse([rx - rivet_r, ry - rivet_r, rx + rivet_r, ry + rivet_r], fill=dark_gold)
        # Main rivet body
        draw.ellipse([rx - rivet_r + 3*SCALE, ry - rivet_r + 3*SCALE, rx + rivet_r - 3*SCALE, ry + rivet_r - 3*SCALE], fill=gold)
        # Highlight pip
        draw.ellipse([rx - rivet_r + 7*SCALE, ry - rivet_r + 7*SCALE, rx - rivet_r + 15*SCALE, ry - rivet_r + 15*SCALE], fill=gold_highlight)

    # Now resize the emblem to fit comfortably inside the chassis
    target_h = int((sH - (margin + s_border) * 2) * 0.88)
    aspect = emblem.width / emblem.height
    target_w = int(target_h * aspect)
    max_w = int((sW - (margin + s_border + rivet_margin) * 2) * 1.15)
    if target_w > max_w:
        target_w = max_w
        target_h = int(target_w / aspect)

    emblem_resized = emblem.resize((target_w, target_h), Image.Resampling.LANCZOS)

    # Add drop shadow under emblem
    shadow = Image.new("RGBA", (sW, sH), (0, 0, 0, 0))
    emblem_x = (sW - target_w) // 2
    emblem_y = (sH - target_h) // 2
    shadow_mask = emblem_resized.split()[-1]
    shadow_color = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 200))
    shadow.paste(shadow_color, (emblem_x, emblem_y + 12*SCALE), mask=shadow_mask)
    shadow = shadow.filter(ImageFilter.GaussianBlur(12*SCALE))

    canvas = Image.alpha_composite(canvas, shadow)

    # Paste emblem
    canvas.paste(emblem_resized, (emblem_x, emblem_y), mask=emblem_resized)

    # Downsample back to W, H with high quality antialiasing
    final_badge = canvas.resize((W, H), Image.Resampling.LANCZOS)

    # Save to public and app
    final_badge.save("public/logo.png", format="PNG")
    final_badge.save("public/logo-badge.png", format="PNG")
    final_badge.save("app/icon.png", format="PNG")
    print("Badge created successfully!")

if __name__ == "__main__":
    create_badge()
