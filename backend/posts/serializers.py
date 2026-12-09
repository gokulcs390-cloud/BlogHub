
from rest_framework import serializers
from .models import BlogPost, BlogImage


class BlogImageSerializer(serializers.ModelSerializer):

    class Meta:
        model = BlogImage
        fields = ['id', 'image']


class BlogPostSerializer(serializers.ModelSerializer):

    gallery_images = BlogImageSerializer(
        many=True,
        read_only=True
    )

    uploaded_images = serializers.ListField(
        child=serializers.ImageField(),
        write_only=True,
        required=False
    )

    class Meta:
        model = BlogPost

        fields = [
            'id',
            'title',
            'description',
            'image',
            'gallery_images',
            'uploaded_images',
            'category',
            'publish_date'
        ]

        read_only_fields = [
            'id',
            'category',
            'publish_date',
            'gallery_images'
        ]

    # Title validation
    def validate_title(self, value):

        if not value.strip():
            raise serializers.ValidationError(
                "Title cannot be empty."
            )

        if len(value) < 3:
            raise serializers.ValidationError(
                "Title must contain at least 3 characters."
            )

        return value

    # Description validation
    def validate_description(self, value):

        if not value.strip():
            raise serializers.ValidationError(
                "Description cannot be empty."
            )

        return value

    # Main image validation
    def validate_image(self, value):

        if value:
            allowed_types = [
                'image/jpeg',
                'image/png',
                'image/webp'
            ]

            if value.content_type not in allowed_types:
                raise serializers.ValidationError(
                    "Only JPG, PNG and WEBP images are allowed."
                )

            if value.size > 5 * 1024 * 1024:
                raise serializers.ValidationError(
                    "Image must be smaller than 5 MB."
                )

        return value

    # Additional images validation
    def validate_uploaded_images(self, value):

        allowed_types = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ]

        for image in value:

            if image.content_type not in allowed_types:
                raise serializers.ValidationError(
                    "Only JPG, PNG and WEBP images are allowed."
                )

            if image.size > 5 * 1024 * 1024:
                raise serializers.ValidationError(
                    "Each image must be smaller than 5 MB."
                )

        return value

    # Main image required only when creating a blog
    def validate(self, attrs):

        if self.instance is None and not attrs.get('image'):
            raise serializers.ValidationError({
                'image': 'Please upload a main image.'
            })

        return attrs

    # CREATE BLOG
    def create(self, validated_data):

        uploaded_images = validated_data.pop(
            'uploaded_images', []
        )

        blog = BlogPost.objects.create(**validated_data)

        for image in uploaded_images:
            BlogImage.objects.create(
                blog=blog,
                image=image
            )

        return blog

    # UPDATE BLOG
    def update(self, instance, validated_data):

        uploaded_images = validated_data.pop(
            'uploaded_images', []
        )

        # Update existing blog fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()

        # Add newly uploaded additional images
        for image in uploaded_images:
            BlogImage.objects.create(
                blog=instance,
                image=image
            )

        return instance
