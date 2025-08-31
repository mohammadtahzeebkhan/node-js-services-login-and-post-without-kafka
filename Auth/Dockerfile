# Step 1: Node.js image use करो
FROM node:18

# Step 2: Container के अंदर working directory बनाओ
WORKDIR /app

# Step 3: Dependencies install करने के लिए package.json copy करो
COPY package*.json ./

# Step 4: npm install चलाओ
RUN npm install

# Step 5: बाकी का code copy करो
COPY . .

# Step 6: Service को run करने का command
CMD ["node", "index.js"]

# Service run होगी on port 4001 (index.js में लिखा होगा)
