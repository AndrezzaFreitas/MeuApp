import { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

// IMPORTANDO AS CORES
import { colors } from "../colors";

// IMPORTANDO AS FUNÇÕES DE ARMAZENAMENTO
import {
  listarHistorico,
  excluirRegistro,
  limparHistorico,
} from "../services/historicoStorage";

export default function HistoricoScreen() {
  // ESTADOS
  const [historico, setHistorico] = useState([]);
  const [carregando, setCarregando] = useState(true);

  // CARREGAR OS REGISTROS
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregarHistorico() {
        try {
          if (historico.length === 0) {
            setCarregando(true);
          }

          const dados = await listarHistorico();

          if (ativo) {
            setHistorico(Array.isArray(dados) ? dados : []);
          }
        } catch (erro) {
          console.error("Erro ao carregar:", erro);

          if (ativo) {
            Alert.alert("Erro", "Não foi possível carregar o histórico.");
          }
        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      carregarHistorico();

      return () => {
        ativo = false;
      };
    }, [historico.length]),
  );

  // FORMATAR DATA
  const formatarData = (data) => {
    if (!data) return "Sem data";
    const dataObj = new Date(data);
    if (Number.isNaN(dataObj.getTime())) {
      return String(data);
    }
    return dataObj.toLocaleString("pt-BR");
  };

  // EXCLUIR UM REGISTRO
  const removerRegistro = async (id) => {
    try {
      const atualizado = await excluirRegistro(id);

      setHistorico(atualizado);
    } catch (erro) {
      console.error("Erro ao excluir:", erro);

      Alert.alert("Erro", "Não foi possível excluir o registro.");
    }
  };

  // LIMPAR TODO O HISTÓRICO
  const apagarTudo = async () => {
    try {
      await limparHistorico();
      setHistorico([]);
    } catch (erro) {
      console.error("Erro ao limpar:", erro);
      Alert.alert("Erro", "Não foi possível limpar o histórico.");
    }
  };

  // MODELO VISUAL DE CADA REGISTRO
  const renderItem = ({ item, index }) => (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 14,
        marginBottom: 12,
        elevation: 2,
      }}
    >
      <Text
        style={{
          fontSize: 17,
          fontWeight: "bold",
          color: "#0F172A",
          marginBottom: 8,
        }}
      >
        {item.nome}
      </Text>

      <Text style={{ color: "#64748B" }}>
        Resultado: {item.contador} / {item.meta}
      </Text>

      <Text style={{ color: "#64748B" }}>Progresso: {item.progresso}%</Text>

      <Text
        style={{
          color: "#64748B",
          fontSize: 12,
          marginTop: 8,
        }}
      >
        Data: {formatarData(item.data)}
      </Text>

      <Pressable
        style={{
          backgroundColor: colors.danger,
          padding: 10,
          borderRadius: 8,
          marginTop: 12,
          alignItems: "center",
        }}
        onPress={() => removerRegistro(item.id ?? index)}
      >
        <Text
          style={{
            color: "#FFFFFF",
            fontWeight: "bold",
          }}
        >
          Excluir registro
        </Text>
      </Pressable>
    </View>
  );

  // INTERFACE PRINCIPAL
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.light.background,
        padding: 16,
      }}
    >
      <Text
        style={{
          fontSize: 23,
          fontWeight: "bold",
          color: colors.light.text,
          marginBottom: 15,
          textAlign: "center",
        }}
      >
        Meu Histórico
      </Text>

      {carregando ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <FlatList
          data={historico}
          keyExtractor={(item, index) => String(item?.id ?? index)}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text
              style={{
                textAlign: "center",
                color: colors.light.subtitle,
                marginTop: 40,
              }}
            >
              Nenhum registro encontrado. Salve seu primeiro resultado!
            </Text>
          }
        />
      )}

      {/* BOTÃO PARA LIMPAR O HISTÓRICO */}
      {!carregando && historico.length > 0 && (
        <Pressable
          style={{
            backgroundColor: colors.danger,
            padding: 15,
            borderRadius: 12,
            alignItems: "center",
            marginTop: 10,
          }}
          onPress={apagarTudo}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontWeight: "bold",
            }}
          >
            Limpar todo o histórico
          </Text>
        </Pressable>
      )}
    </View>
  );
}
