import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import pickle

# Step 1: Dataset ko load karna
# Yeh sunishchit karein ki 'Crop_recommendation.csv' file اسی folder mein hai
try:
    df = pd.read_csv('Crop_recommendation.csv')
    print("Dataset successfully loaded.")
except FileNotFoundError:
    print("Error: 'Crop_recommendation.csv' file not found. Please download it and place it in the same folder.")
    exit()

# Step 2: Features (Input) aur Target (Output) ko alag karna
# X mein woh sabhi columns hain jinke आधार par faisla hoga
X = df[['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']]
# y mein woh column hai jiska hum pata lagana chahte hain (yaani fasal)
y = df['label']

# Step 3: Data ko Training aur Testing set mein baantna
# 80% data training ke liye, 20% testing ke liye
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
print("Data split into training and testing sets.")

# Step 4: Model ko train karna
# Hum 'Random Forest' algorithm ka istemal kar rahe hain, jo is kaam ke liye bahut accha hai
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)
print("Model training completed.")

# Step 5: Model ki accuracy check karna
accuracy = model.score(X_test, y_test)
print(f"Model Accuracy: {accuracy * 100:.2f}%")

# Step 6: Trained model ko ek file mein save karna
# 'wb' ka matlab hai 'write binary' mode mein file ko kholna
with open('crop_model.pkl', 'wb') as file:
    pickle.dump(model, file)

print("Model has been saved as 'crop_model.pkl'")