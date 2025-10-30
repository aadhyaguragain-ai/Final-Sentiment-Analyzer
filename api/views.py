from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json

from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from .models import SavedAnalysis

# Use NLTK VADER (no PyTorch needed!)
try:
    from nltk.sentiment import SentimentIntensityAnalyzer
    import nltk
    
    # Download required data
    try:
        nltk.data.find('vader_lexicon')
    except:
        nltk.download('vader_lexicon')
    
    sentiment_analyzer = SentimentIntensityAnalyzer()
    print("✓ VADER model loaded successfully!")
except Exception as e:
    sentiment_analyzer = None
    print(f"✗ Error: {e}")

@csrf_exempt
@require_http_methods(["POST"])
def analyze_sentiment(request):
    try:
        data = json.loads(request.body)
        text = data.get('text', '').strip()
        
        if not text:
            return JsonResponse({'error': 'Text is required'}, status=400)
        
        if not sentiment_analyzer:
            return JsonResponse({'error': 'Model not loaded'}, status=500)
        
        # Get VADER scores
        scores = sentiment_analyzer.polarity_scores(text)
        
        # Determine sentiment
        if scores['compound'] >= 0.05:
            sentiment = 'POSITIVE'
            confidence = scores['pos']
        elif scores['compound'] <= -0.05:
            sentiment = 'NEGATIVE'
            confidence = scores['neg']
        else:
            sentiment = 'NEUTRAL'
            confidence = scores['neu']
        
        return JsonResponse({
            'text': text,
            'sentiment': sentiment,
            'confidence': round(confidence, 4),
            'scores': {
                'positive': round(scores['pos'], 4),
                'neutral': round(scores['neu'], 4),
                'negative': round(scores['neg'], 4)
            }
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@require_http_methods(["GET"])
def health_check(request):
    return JsonResponse({
        'status': 'running',
        'model': 'NLTK VADER',
        'model_loaded': sentiment_analyzer is not None
    })

@csrf_exempt
@require_http_methods(["POST"])
def register_user(request):
    try:
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        username = email.split('@')[0]  # Use email prefix as username
        
        if User.objects.filter(email=email).exists():
            return JsonResponse({'error': 'Email already exists'}, status=400)
        
        user = User.objects.create_user(username=username, email=email, password=password)
        login(request, user)
        
        return JsonResponse({
            'success': True,
            'message': 'Registration successful',
            'user': username
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def login_user(request):
    try:
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        
        try:
            user_obj = User.objects.get(email=email)
            user = authenticate(request, username=user_obj.username, password=password)
        except User.DoesNotExist:
            return JsonResponse({'error': 'Invalid credentials'}, status=401)
        
        if user is not None:
            login(request, user)
            return JsonResponse({
                'success': True,
                'message': 'Login successful',
                'user': user.username
            })
        else:
            return JsonResponse({'error': 'Invalid credentials'}, status=401)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def logout_user(request):
    logout(request)
    return JsonResponse({'success': True, 'message': 'Logged out successfully'})

@csrf_exempt
@require_http_methods(["POST"])
def save_analysis(request):
    try:
        if not request.user.is_authenticated:
            return JsonResponse({'error': 'Please login first'}, status=401)
        
        data = json.loads(request.body)
        
        SavedAnalysis.objects.create(
            user=request.user,
            text=data.get('text'),
            sentiment=data.get('sentiment'),
            confidence=data.get('confidence'),
            positive_score=data.get('scores', {}).get('positive', 0),
            neutral_score=data.get('scores', {}).get('neutral', 0),
            negative_score=data.get('scores', {}).get('negative', 0)
        )
        
        return JsonResponse({'success': True, 'message': 'Analysis saved successfully'})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@require_http_methods(["GET"])
def get_saved_analyses(request):
    try:
        if not request.user.is_authenticated:
            return JsonResponse({'error': 'Please login first'}, status=401)
        
        analyses = SavedAnalysis.objects.filter(user=request.user)
        results = [{
            'id': a.id,
            'text': a.text,
            'sentiment': a.sentiment,
            'confidence': a.confidence,
            'scores': {
                'positive': a.positive_score,
                'neutral': a.neutral_score,
                'negative': a.negative_score
            },
            'date': a.created_at.strftime('%Y-%m-%d %H:%M')
        } for a in analyses]
        
        return JsonResponse({'results': results})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@require_http_methods(["GET"])
def check_auth(request):
    return JsonResponse({
        'authenticated': request.user.is_authenticated,
        'username': request.user.username if request.user.is_authenticated else None
    })