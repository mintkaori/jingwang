/**
 * Firebase 연결 테스트 스크립트
 * 이 스크립트는 Firebase 설정이 올바른지 확인합니다.
 */

const { initializeApp, getApps } = require('firebase/app');
const { getFirestore, connectFirestoreEmulator } = require('firebase/firestore');
const { getAuth, connectAuthEmulator } = require('firebase/auth');
const fs = require('fs');
const path = require('path');

console.log('🔥 Firebase 연결 테스트 시작...\n');

// .env.local 파일 확인
const envPath = path.join(process.cwd(), '.env.local');
const envExamplePath = path.join(process.cwd(), '.env.example');

let envExists = fs.existsSync(envPath);
let envExampleExists = fs.existsSync(envExamplePath);

console.log('📁 환경 변수 파일 확인:');
console.log(`   .env.local: ${envExists ? '✅ 존재함' : '❌ 없음'}`);
console.log(`   .env.example: ${envExampleExists ? '✅ 존재함' : '❌ 없음'}\n`);

// 환경 변수 읽기
let config = {};
if (envExists) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
            const [key, ...valueParts] = trimmed.split('=');
            const value = valueParts.join('=').trim();
            if (key && value) {
                config[key.trim()] = value.replace(/^["']|["']$/g, '');
            }
        }
    });
}

// Firebase 설정 확인
const requiredEnvVars = [
    'NEXT_PUBLIC_FIREBASE_API_KEY',
    'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
    'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
    'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
    'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
    'NEXT_PUBLIC_FIREBASE_APP_ID'
];

console.log('🔑 Firebase 환경 변수 확인:');
let allConfigured = true;
requiredEnvVars.forEach(key => {
    const value = config[key] || process.env[key];
    const isSet = value && value !== 'mock_key' && value !== 'mock_domain' && value !== 'mock_project' && 
                  value !== 'mock_bucket' && value !== 'mock_sender' && value !== 'mock_app';
    
    if (isSet) {
        const maskedValue = value.length > 20 ? value.substring(0, 10) + '...' + value.substring(value.length - 5) : value;
        console.log(`   ${key}: ✅ 설정됨 (${maskedValue})`);
    } else {
        console.log(`   ${key}: ❌ 설정되지 않음`);
        allConfigured = false;
    }
});

// measurementId 확인 (선택사항)
const measurementId = config.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID;
if (measurementId) {
    console.log(`   NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID: ✅ 설정됨 (${measurementId}) - Analytics 활성화`);
} else {
    console.log(`   NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID: ⚠️  설정되지 않음 (선택사항, Analytics 사용 시 필요)`);
}

console.log('');

if (!allConfigured) {
    console.log('⚠️  경고: 일부 환경 변수가 설정되지 않았거나 mock 값입니다.');
    console.log('   .env.local 파일을 생성하고 Firebase 콘솔에서 발급받은 키를 입력하세요.\n');
}

// Firebase 초기화 시도
if (allConfigured) {
    console.log('🚀 Firebase 초기화 시도...');
    
    try {
        const firebaseConfig = {
            apiKey: config.NEXT_PUBLIC_FIREBASE_API_KEY || process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
            authDomain: config.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
            projectId: config.NEXT_PUBLIC_FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
            storageBucket: config.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
            messagingSenderId: config.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
            appId: config.NEXT_PUBLIC_FIREBASE_APP_ID || process.env.NEXT_PUBLIC_FIREBASE_APP_ID
        };

        // measurementId는 선택사항 (Analytics 사용 시 필요)
        if (config.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID) {
            firebaseConfig.measurementId = config.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID;
        }

        // 기존 앱이 있으면 제거
        if (getApps().length > 0) {
            console.log('   기존 Firebase 앱 인스턴스 발견, 새로 초기화합니다...');
        }

        const app = initializeApp(firebaseConfig);
        const db = getFirestore(app);
        const auth = getAuth(app);

        console.log('   ✅ Firebase 앱 초기화 성공');
        console.log(`   📦 프로젝트 ID: ${firebaseConfig.projectId}`);
        console.log(`   🔐 인증 도메인: ${firebaseConfig.authDomain}`);
        console.log(`   💾 Firestore: 초기화됨`);
        console.log(`   🔑 Auth: 초기화됨`);
        if (firebaseConfig.measurementId) {
            console.log(`   📊 Analytics: 활성화됨 (${firebaseConfig.measurementId})`);
        }
        console.log('');

        console.log('✅ Firebase 연결 설정이 올바릅니다!\n');
        console.log('📝 다음 단계:');
        console.log('   1. Firebase 콘솔에서 Authentication과 Firestore가 활성화되어 있는지 확인하세요.');
        console.log('   2. Firestore 보안 규칙이 올바르게 설정되어 있는지 확인하세요.');
        console.log('   3. 개발 서버를 실행하여 실제 연결을 테스트하세요: npm run dev\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Firebase 초기화 실패:');
        console.error(`   ${error.message}\n`);
        console.log('💡 해결 방법:');
        console.log('   1. Firebase 콘솔에서 웹 앱 설정을 확인하세요.');
        console.log('   2. 환경 변수 값이 올바른지 확인하세요.');
        console.log('   3. 네트워크 연결을 확인하세요.\n');
        process.exit(1);
    }
} else {
    console.log('❌ 환경 변수가 모두 설정되지 않아 Firebase를 초기화할 수 없습니다.\n');
    console.log('📝 설정 방법:');
    console.log('   1. 프로젝트 루트에 .env.local 파일을 생성하세요.');
    console.log('   2. Firebase 콘솔 (https://console.firebase.google.com)에서 프로젝트 설정 > 일반 탭으로 이동');
    console.log('   3. "내 앱" 섹션에서 웹 앱의 설정을 복사하여 .env.local에 입력하세요.\n');
    console.log('   예시:');
    console.log('   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key');
    console.log('   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com');
    console.log('   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id');
    console.log('   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com');
    console.log('   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id');
    console.log('   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id');
    console.log('   NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX (선택사항, Analytics 사용 시)\n');
    
    process.exit(1);
}

