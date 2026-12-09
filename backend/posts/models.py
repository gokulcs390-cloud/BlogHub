
from django.db import models


class BlogPost(models.Model):

    CATEGORY_CHOICES = [
        ('Travel', 'Travel'),
        ('Technology', 'Technology'),
        ('Sports', 'Sports'),
        ('Health', 'Health'),
        ('Food', 'Food'),
        ('Education', 'Education'),
        ('Finance', 'Finance'),
        ('Lifestyle', 'Lifestyle'),
        ('Other', 'Other'),
    ]

    title = models.CharField(max_length=200)

    description = models.TextField()

    image = models.ImageField(upload_to='blogs/')

    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES,
        default='Other'
    )

    publish_date = models.DateTimeField(auto_now_add=True)

    def detect_category(self):

        content = (self.title + " " + self.description).lower()

        keywords = {
            'Travel': ['travel', 'tourism', 'trip', 'places', 'vacation', 'goa', 'hotel'],
            'Technology': ['technology', 'python', 'django', 'javascript', 'ai', 'computer', 'software'],
            'Sports': ['sports', 'football', 'cricket', 'tennis', 'player', 'match'],
            'Health': ['health', 'fitness', 'exercise', 'medical', 'healthy', 'yoga'],
            'Food': ['food', 'recipe', 'cooking', 'restaurant', 'diet', 'meal'],
            'Education': ['education', 'school', 'college', 'student', 'learning', 'course'],
            'Finance': ['finance', 'money', 'saving', 'investment', 'budget', 'bank'],
            'Lifestyle': ['lifestyle', 'fashion', 'beauty', 'daily life', 'relationship'],
        }

        for category, words in keywords.items():
            if any(word in content for word in words):
                return category

        return 'Other'

    def save(self, *args, **kwargs):
        self.category = self.detect_category()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title



class BlogImage(models.Model):

    blog = models.ForeignKey(
        BlogPost,
        on_delete=models.CASCADE,
        related_name='gallery_images'
    )

    image = models.ImageField(upload_to='blogs/gallery/')

    def __str__(self):
        return f"Image for {self.blog.title}"
