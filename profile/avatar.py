
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

img = Image.open("assets/myphoto.jpg").convert("RGB")

# Create square background without cutting the original photo
background = ImageOps.fit(
    img, (512, 512),
    centering=(0.5, 0.5)
).filter(ImageFilter.GaussianBlur(25))

# Fit complete photo inside the square
foreground = ImageOps.contain(
    img, (480, 480),
    method=Image.Resampling.LANCZOS
)

# Center the complete photo
x = (512 - foreground.width) // 2
y = (512 - foreground.height) // 2

background.paste(foreground, (x, y))

# Improve clarity
background = ImageEnhance.Sharpness(background).enhance(1.5)
background.save("assets/avatar.png")

print("Full-face avatar created successfully!")
