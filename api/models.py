from django.db import models
from django.contrib.auth.models import User

class SavedAnalysis(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    text = models.TextField()
    sentiment = models.CharField(max_length=20)
    confidence = models.FloatField()
    positive_score = models.FloatField()
    neutral_score = models.FloatField()
    negative_score = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.sentiment}"