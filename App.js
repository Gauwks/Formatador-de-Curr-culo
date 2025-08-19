import React, { useState, useRef } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import ViewShot from 'react-native-view-shot';
import RNHTMLtoPDF from 'react-native-html-to-pdf';

const { width } = Dimensions.get('window');

const InputField = ({
  placeholder,
  value,
  onChangeText,
  multiline = false,
  keyboardType = 'default',
  maxLength,
}) => (
  <TextInput
    style={[styles.input, multiline && { height: Math.max(80, width * 0.08) }]}
    placeholder={placeholder}
    value={value}
    onChangeText={onChangeText}
    multiline={multiline}
    keyboardType={keyboardType}
    maxLength={maxLength}
  />
);

const App = () => {
  const [nome, setNome] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [endereco, setEndereco] = useState('');
  const [formacao, setFormacao] = useState('');
  const [experiencia, setExperiencia] = useState('');
  const [idiomas, setIdiomas] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [showCV, setShowCV] = useState(false);

  const viewShotRef = useRef();

  const validarEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validarData = (data) => /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[012])\/\d{4}$/.test(data);
  const validarTelefone = (tel) => /^\(\d{2}\) \d{4,5}-\d{4}$/.test(tel);

  const handleCriarCV = () => {
    if (!validarData(dataNascimento)) {
      Alert.alert('Erro', 'Data de nascimento inválida! Use DD/MM/AAAA.');
      return;
    }
    if (!validarEmail(email)) {
      Alert.alert('Erro', 'Email inválido!');
      return;
    }
    if (!validarTelefone(telefone)) {
      Alert.alert('Erro', 'Telefone inválido! Use (XX) XXXXX-XXXX.');
      return;
    }
    setShowCV(true);
  };

  const formatTelefone = (text) => {
    let cleaned = text.replace(/\D/g, '');
    if (cleaned.length > 11) cleaned = cleaned.slice(0, 11);
    if (cleaned.length > 6) {
      cleaned = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    } else if (cleaned.length > 2) {
      cleaned = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`;
    } else if (cleaned.length > 0) {
      cleaned = `(${cleaned}`;
    }
    setTelefone(cleaned);
  };

  const salvarComoImagem = async () => {
    // Pequeno delay para garantir renderização completa
    setTimeout(async () => {
      try {
        const uri = await viewShotRef.current.capture();
        Alert.alert('Imagem salva!', `Arquivo salvo em: ${uri}`);
      } catch (error) {
        Alert.alert('Erro', 'Não foi possível salvar a imagem.');
      }
    }, 300);
  };

  const salvarComoPDF = async () => {
    try {
      const html = `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h1>${nome || 'Seu Nome Aqui'}</h1>
          <p>${dataNascimento} | ${endereco}</p>
          <p>${telefone} | ${email}</p>
          ${formacao ? `<h2>Formação Acadêmica</h2><p>${formacao}</p>` : ''}
          ${experiencia ? `<h2>Experiência Profissional</h2><p>${experiencia}</p>` : ''}
          ${idiomas ? `<h2>Idiomas</h2><p>${idiomas}</p>` : ''}
        </div>
      `;
      const options = {
        html,
        fileName: 'MeuCV',
        directory: 'Documents',
      };
      const file = await RNHTMLtoPDF.convert(options);
      Alert.alert('PDF gerado!', `Salvo em: ${file.filePath}`);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível gerar o PDF.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 50 }}>
        <Text style={styles.title}>Formatador de CV</Text>

        <InputField placeholder="Nome Completo" value={nome} onChangeText={setNome} />
        <InputField
          placeholder="Data de Nascimento (DD/MM/AAAA)"
          value={dataNascimento}
          onChangeText={setDataNascimento}
          keyboardType="numeric"
          maxLength={10}
        />
        <InputField placeholder="Endereço" value={endereco} onChangeText={setEndereco} />
        <InputField placeholder="Telefone" value={telefone} onChangeText={formatTelefone} keyboardType="phone-pad" maxLength={15} />
        <InputField placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <InputField placeholder="Formação Acadêmica" value={formacao} onChangeText={setFormacao} multiline />
        <InputField placeholder="Experiência Profissional" value={experiencia} onChangeText={setExperiencia} multiline />
        <InputField placeholder="Idiomas" value={idiomas} onChangeText={setIdiomas} multiline />

        <TouchableOpacity style={styles.button} onPress={handleCriarCV}>
          <Text style={styles.buttonText}>Criar Currículo</Text>
        </TouchableOpacity>

        {showCV && (
          <>
            <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1 }}>
              <View style={[styles.cvContainer, { minHeight: 500 }]}>
                <Text style={styles.cvHeader}>{nome || 'Seu Nome Aqui'}</Text>
                <Text style={styles.cvSubheader}>{dataNascimento} | {endereco}</Text>
                <Text style={styles.cvSubheader}>{telefone} | {email}</Text>

                {formacao ? (
                  <>
                    <Text style={styles.cvSectionTitle}>Formação Acadêmica</Text>
                    <Text style={styles.cvText}>{formacao}</Text>
                  </>
                ) : null}

                {experiencia ? (
                  <>
                    <Text style={styles.cvSectionTitle}>Experiência Profissional</Text>
                    <Text style={styles.cvText}>{experiencia}</Text>
                  </>
                ) : null}

                {idiomas ? (
                  <>
                    <Text style={styles.cvSectionTitle}>Idiomas</Text>
                    <Text style={styles.cvText}>{idiomas}</Text>
                  </>
                ) : null}
              </View>
            </ViewShot>

            <View style={{ marginTop: 20, alignItems: 'center' }}>
              <TouchableOpacity style={styles.button} onPress={salvarComoImagem}>
                <Text style={styles.buttonText}>Salvar como Imagem</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.button} onPress={salvarComoPDF}>
                <Text style={styles.buttonText}>Salvar como PDF</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    padding: width > 1200 ? 50 : 25,
    alignItems: 'center',
  },
  title: {
    fontSize: width > 768 ? 34 : 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: width > 768 ? 40 : 30,
    marginBottom: width > 768 ? 30 : 20,
    color: '#333',
  },
  input: {
    backgroundColor: '#fff',
    paddingHorizontal: width > 768 ? 20 : 15,
    paddingVertical: width > 768 ? 15 : 10,
    borderRadius: 10,
    marginBottom: width > 768 ? 20 : 15,
    borderWidth: 1,
    borderColor: '#ccc',
    fontSize: width > 768 ? 18 : 16,
    width: '90%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  button: {
    backgroundColor: '#4CAF50',
    paddingVertical: width > 768 ? 18 : 15,
    borderRadius: 10,
    marginBottom: width > 768 ? 20 : 15,
    width: '90%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  buttonText: {
    textAlign: 'center',
    color: '#fff',
    fontSize: width > 768 ? 20 : 18,
    fontWeight: 'bold',
  },
  cvContainer: {
    backgroundColor: '#fff',
    padding: width > 768 ? 30 : 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    marginTop: width > 768 ? 30 : 20,
    width: '90%',
    maxWidth: 900,
    alignSelf: 'center',
    minHeight: 500, 
  },
  cvHeader: {
    fontSize: width > 768 ? 30 : 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  cvSubheader: {
    textAlign: 'center',
    marginBottom: 25,
    color: 'gray',
    fontSize: width > 768 ? 16 : 14,
  },
  cvSectionTitle: {
    fontSize: width > 768 ? 20 : 18,
    fontWeight: 'bold',
    marginTop: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 7,
  },
  cvText: {
    marginTop: 8,
    fontSize: width > 768 ? 16 : 14,
    lineHeight: width > 768 ? 24 : 20,
  },
});

export default App;
